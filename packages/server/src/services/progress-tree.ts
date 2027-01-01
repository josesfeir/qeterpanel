import { db } from "@dokploy/server/db";
import {
	gitProvider,
	member,
	notifications,
	organization,
	passkey,
	projects,
	schedules,
	server,
	user,
} from "@dokploy/server/db/schema";
import { and, eq, inArray, or } from "drizzle-orm";
import {
	getAllBackupsForOrganization,
	getAllDomainsForOrganization,
	getAllServicesForOrganization,
} from "./overview";
import type { OverviewDomain, OverviewService } from "./overview-shared";

/** Bottom to top: the order in which it makes sense to do them. */
export const TREE_STEPS = [
	"maljut",
	"yesod",
	"hod",
	"netzaj",
	"tiferet",
	"guevura",
	"jesed",
	"bina",
	"jojma",
	"keter",
] as const;
export type TreeStep = (typeof TREE_STEPS)[number];

/** A running service behind HTTPS on a real domain, not the free one the panel generates. */
export const hasPublishedDomain = (
	domains: Pick<
		OverviewDomain,
		"host" | "https" | "enabled" | "domainType" | "serviceOwnerId"
	>[],
	services: Pick<OverviewService, "id" | "status">[],
) => {
	const running = new Set(
		services.filter((s) => s.status === "done").map((s) => s.id),
	);
	return domains.some(
		(d) =>
			d.https &&
			d.enabled &&
			d.domainType !== "preview" &&
			!/\.(sslip\.io|traefik\.me)$/i.test(d.host) &&
			running.has(d.serviceOwnerId),
	);
};

const findEarnedSteps = async (
	orgId: string,
	pending: Set<TreeStep>,
): Promise<TreeStep[]> => {
	const needs = (...steps: TreeStep[]) => steps.some((s) => pending.has(s));
	const services = needs("yesod", "hod", "tiferet", "jojma", "keter")
		? await getAllServicesForOrganization(orgId, null)
		: [];

	const checks: Record<TreeStep, () => Promise<boolean> | boolean> = {
		maljut: async () =>
			!!(await db.query.projects.findFirst({
				where: eq(projects.organizationId, orgId),
				columns: { projectId: true },
			})),
		yesod: () => services.length > 0,
		hod: () => services.some((s) => s.status === "done"),
		netzaj: async () =>
			!!(await db.query.gitProvider.findFirst({
				where: eq(gitProvider.organizationId, orgId),
				columns: { gitProviderId: true },
			})),
		tiferet: () => services.length >= 5,
		guevura: async () => {
			const rows = await db
				.select({ id: user.id })
				.from(member)
				.innerJoin(user, eq(member.userId, user.id))
				.leftJoin(passkey, eq(passkey.userId, user.id))
				.where(
					and(
						eq(member.organizationId, orgId),
						or(eq(user.twoFactorEnabled, true), eq(passkey.userId, user.id)),
					),
				)
				.limit(1);
			return rows.length > 0;
		},
		jesed: async () =>
			!!(await db.query.notifications.findFirst({
				where: eq(notifications.organizationId, orgId),
				columns: { notificationId: true },
			})),
		bina: async () =>
			(
				await getAllBackupsForOrganization(orgId, null, {
					backup: true,
					volumeBackup: true,
				})
			).some((b) => b.status === "done"),
		jojma: async () => {
			const serviceIds = services.map((s) => s.id);
			const row = await db.query.schedules.findFirst({
				where: and(
					eq(schedules.enabled, true),
					or(
						eq(schedules.organizationId, orgId),
						inArray(
							schedules.serverId,
							db
								.select({ id: server.serverId })
								.from(server)
								.where(eq(server.organizationId, orgId)),
						),
						inArray(schedules.applicationId, serviceIds),
						inArray(schedules.composeId, serviceIds),
					),
				),
				columns: { scheduleId: true },
			});
			return !!row;
		},
		keter: async () =>
			hasPublishedDomain(
				await getAllDomainsForOrganization(orgId, null),
				services,
			),
	};

	const results = await Promise.all(
		[...pending].map(async (step) => ((await checks[step]()) ? step : null)),
	);
	return results.filter((step) => step !== null);
};

/** The organization's 10 achievements. Once earned, one is never lost, so they are saved. */
export const getProgressTree = async (orgId: string) => {
	const org = await db.query.organization.findFirst({
		where: eq(organization.id, orgId),
		columns: { treeSteps: true, treeHidden: true },
	});
	const done = new Set(org?.treeSteps);
	if (org && !org.treeHidden) {
		const pending = new Set(TREE_STEPS.filter((step) => !done.has(step)));
		const earned = pending.size ? await findEarnedSteps(orgId, pending) : [];
		if (earned.length) {
			for (const step of earned) done.add(step);
			await db
				.update(organization)
				.set({ treeSteps: [...done] })
				.where(eq(organization.id, orgId));
		}
	}
	return {
		hidden: org?.treeHidden ?? true,
		steps: TREE_STEPS.map((id) => ({ id, done: done.has(id) })),
	};
};

export const setProgressTreeHidden = async (orgId: string, hidden: boolean) => {
	await db
		.update(organization)
		.set({ treeHidden: hidden })
		.where(eq(organization.id, orgId));
};
