import { standardSchemaResolver as zodResolver } from "@hookform/resolvers/standard-schema";
import {
	ChevronRight,
	Globe,
	Loader2,
	PlusIcon,
	ShieldCheck,
	Sparkles,
	TrashIcon,
	Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EnterpriseFeatureGate } from "~/components/proprietary/enterprise-feature-gate";
import { AlertBlock } from "~/components/shared/alert-block";
import { DialogAction } from "~/components/shared/dialog-action";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Switch } from "~/components/ui/switch";
import { Textarea } from "~/components/ui/textarea";
import { t } from "~/lib/i18n";
import { pluralize } from "~/lib/utils";
import { api } from "~/utils/api";

/** Labels and descriptions for each resource */
const RESOURCE_META: Record<string, { label: string; description: string }> = {
	project: {
		get label() {
			return t("Projects");
		},
		get description() {
			return t("Manage project creation and deletion");
		},
	},
	service: {
		get label() {
			return t("Services");
		},
		get description() {
			return t(
				"Manage services (applications, databases, compose) within projects",
			);
		},
	},
	environment: {
		get label() {
			return t("Environments");
		},
		get description() {
			return t("Manage environment creation, viewing, and deletion");
		},
	},
	docker: {
		label: "Docker",
		get description() {
			return t("Access to Docker containers, images, and volumes management");
		},
	},
	sshKeys: {
		get label() {
			return t("SSH Keys");
		},
		get description() {
			return t("Manage SSH key configurations for servers and repositories");
		},
	},
	gitProviders: {
		get label() {
			return t("Git Providers");
		},
		get description() {
			return t("Access to Git providers (GitHub, GitLab, Bitbucket, Gitea)");
		},
	},
	traefikFiles: {
		get label() {
			return t("Traefik Files");
		},
		get description() {
			return t("Access to the Traefik file system configuration");
		},
	},
	api: {
		get label() {
			return t("API / CLI");
		},
		get description() {
			return t("Access to API keys and CLI usage");
		},
	},
	// Enterprise-only resources
	volume: {
		get label() {
			return t("Volumes");
		},
		get description() {
			return t("Manage persistent volumes and mounts attached to services");
		},
	},
	deployment: {
		get label() {
			return t("Deployments");
		},
		get description() {
			return t("Trigger, view, and cancel service deployments");
		},
	},
	envVars: {
		get label() {
			return t("Service Env Vars");
		},
		get description() {
			return t("View and edit environment variables of services");
		},
	},
	projectEnvVars: {
		get label() {
			return t("Project Shared Env Vars");
		},
		get description() {
			return t("View and edit shared environment variables at project level");
		},
	},
	environmentEnvVars: {
		get label() {
			return t("Environment Shared Env Vars");
		},
		get description() {
			return t(
				"View and edit shared environment variables at environment level",
			);
		},
	},
	server: {
		get label() {
			return t("Servers");
		},
		get description() {
			return t("Manage remote servers and nodes");
		},
	},
	registry: {
		get label() {
			return t("Registries");
		},
		get description() {
			return t("Manage Docker image registries");
		},
	},
	certificate: {
		get label() {
			return t("Certificates");
		},
		get description() {
			return t("Manage SSL/TLS certificates");
		},
	},
	backup: {
		get label() {
			return t("Backups");
		},
		get description() {
			return t("Manage database backups and restores");
		},
	},
	volumeBackup: {
		get label() {
			return t("Volume Backups");
		},
		get description() {
			return t("Manage Docker volume backups and restores");
		},
	},
	schedule: {
		get label() {
			return t("Schedules");
		},
		get description() {
			return t("Manage scheduled jobs (commands, deployments, scripts)");
		},
	},
	domain: {
		get label() {
			return t("Domains");
		},
		get description() {
			return t("Manage custom domains assigned to services");
		},
	},
	destination: {
		get label() {
			return t("S3 Destinations");
		},
		get description() {
			return t(
				"Manage S3-compatible backup destinations (AWS, Cloudflare R2, etc.)",
			);
		},
	},
	notification: {
		get label() {
			return t("Notifications");
		},
		get description() {
			return t(
				"Manage notification providers (Slack, Discord, Telegram, etc.)",
			);
		},
	},
	tag: {
		get label() {
			return t("Tags");
		},
		get description() {
			return t("Manage tags to organize and categorize projects");
		},
	},
	member: {
		get label() {
			return t("Users");
		},
		get description() {
			return t("Manage organization members, invitations, and roles");
		},
	},
	logs: {
		get label() {
			return t("Logs");
		},
		get description() {
			return t("View service and deployment logs");
		},
	},
	monitoring: {
		get label() {
			return t("Monitoring");
		},
		get description() {
			return t("View server and service metrics (CPU, RAM, disk)");
		},
	},
	auditLog: {
		get label() {
			return t("Audit Logs");
		},
		get description() {
			return t("View the audit log of actions performed in the organization");
		},
	},
	vaultProvider: {
		get label() {
			return t("Secrets Providers");
		},
		get description() {
			return t(
				"Manage external secret managers (HashiCorp Vault, AWS, Azure, Infisical, Doppler, Scaleway, Phase) and where their secrets can be referenced",
			);
		},
	},
	dnsProvider: {
		get label() {
			return t("DNS Providers");
		},
		get description() {
			return t(
				"Manage DNS providers (Cloudflare, AWS Route53) and create, update, or delete their DNS records",
			);
		},
	},
	sandbox: {
		get label() {
			return t("Sandboxes");
		},
		get description() {
			return t(
				"Create ephemeral sandbox containers, run commands and manage files inside them",
			);
		},
	},
	telemetryProvider: {
		get label() {
			return t("Logs & Metrics");
		},
		get description() {
			return t(
				"Manage the providers (Grafana Loki, Prometheus, Datadog, New Relic, etc.) that container logs and metrics are shipped to",
			);
		},
	},
	ai: {
		get label() {
			return t("AI Settings");
		},
		get description() {
			return t(
				"Manage AI providers, models, and use AI features (log analysis, suggestions)",
			);
		},
	},
};

/** Descriptions for each action within a resource */
const ACTION_META: Record<
	string,
	Record<string, { label: string; description: string }>
> = {
	project: {
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create new projects");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete projects and all their content");
			},
		},
	},
	service: {
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create new services inside projects");
			},
		},
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View services, logs, and deployments");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete services from projects");
			},
		},
	},
	environment: {
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create new environments in projects");
			},
		},
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View environments and their services");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete environments and their content");
			},
		},
	},
	docker: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View Docker containers, images, networks, and volumes");
			},
		},
	},
	sshKeys: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View SSH key configurations");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create and edit SSH keys");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove SSH keys");
			},
		},
	},
	gitProviders: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View Git provider connections");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create and update Git provider connections");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove Git provider connections");
			},
		},
	},
	traefikFiles: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View Traefik configuration files");
			},
		},
		write: {
			get label() {
				return t("Write");
			},
			get description() {
				return t("Edit and save Traefik configuration files");
			},
		},
	},
	api: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("Create and manage API keys for CLI access");
			},
		},
	},
	volume: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View volumes and mounts attached to services");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add and edit volumes and mounts");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove volumes and mounts from services");
			},
		},
	},
	deployment: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View deployment history and status");
			},
		},
		create: {
			get label() {
				return t("Deploy");
			},
			get description() {
				return t("Trigger new deployments manually");
			},
		},
		cancel: {
			get label() {
				return t("Cancel");
			},
			get description() {
				return t("Cancel running deployments");
			},
		},
	},
	envVars: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View environment variable values");
			},
		},
		write: {
			get label() {
				return t("Write");
			},
			get description() {
				return t("Create, update, and delete environment variables");
			},
		},
	},
	projectEnvVars: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View project-level shared environment variables");
			},
		},
		write: {
			get label() {
				return t("Write");
			},
			get description() {
				return t("Edit project-level shared environment variables");
			},
		},
	},
	environmentEnvVars: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View environment-level shared environment variables");
			},
		},
		write: {
			get label() {
				return t("Write");
			},
			get description() {
				return t("Edit environment-level shared environment variables");
			},
		},
	},
	server: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View server list and connection details");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add new remote servers");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove servers from the organization");
			},
		},
		terminal: {
			get label() {
				return t("Terminal");
			},
			get description() {
				return t("Open an SSH root shell on remote servers");
			},
		},
	},
	registry: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View configured Docker registries");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add new Docker registries");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove Docker registries");
			},
		},
	},
	certificate: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View SSL/TLS certificates");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Issue and configure new certificates");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove certificates");
			},
		},
	},
	backup: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View backup history and status");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Trigger manual backups");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete backup files");
			},
		},
		restore: {
			get label() {
				return t("Restore");
			},
			get description() {
				return t("Restore a database from a backup");
			},
		},
	},
	volumeBackup: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View volume backup history and status");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create and trigger volume backups");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Update volume backup configuration");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete volume backup files");
			},
		},
		restore: {
			get label() {
				return t("Restore");
			},
			get description() {
				return t("Restore a Docker volume from a backup");
			},
		},
	},
	schedule: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View scheduled jobs and their history");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create and run scheduled jobs");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Update scheduled job configuration");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete scheduled jobs");
			},
		},
	},
	domain: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View domains assigned to services");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Assign new domains to services");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove domains from services");
			},
		},
	},
	destination: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View S3 backup destinations");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add and edit S3 destinations");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove S3 destinations");
			},
		},
	},
	notification: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View notification providers");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add and edit notification providers");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove notification providers");
			},
		},
	},
	tag: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View tags");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Create new tags");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Edit existing tags");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete tags");
			},
		},
	},
	member: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View the list of organization members");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Invite new members to the organization");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Change member roles and permissions");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove members from the organization");
			},
		},
	},
	logs: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View real-time and historical logs");
			},
		},
	},
	monitoring: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View CPU, RAM, disk, and network metrics");
			},
		},
	},
	auditLog: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View the audit log history");
			},
		},
	},
	vaultProvider: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View providers and secret names for env autocomplete");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Connect new secret providers and test their connection");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t(
					"Edit provider credentials and project/environment assignments",
				);
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove secret providers");
			},
		},
	},
	dnsProvider: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View configured DNS providers and their zones/records");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t(
					"Connect new DNS providers, test their connection, and create records",
				);
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Edit provider credentials and update existing records");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove DNS providers and delete their records");
			},
		},
	},
	sandbox: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View sandboxes, their files and details");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t(
					"Create sandboxes, run commands, write files, extend timeouts and kill them",
				);
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Delete sandbox records and their containers");
			},
		},
	},
	telemetryProvider: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t("View configured logs and metrics providers");
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t(
					"Add new providers, test their connection and deploy the Vector agent",
				);
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove logs and metrics providers");
			},
		},
	},
	ai: {
		read: {
			get label() {
				return t("Read");
			},
			get description() {
				return t(
					"View AI providers and use AI features (log analysis, suggestions)",
				);
			},
		},
		create: {
			get label() {
				return t("Create");
			},
			get description() {
				return t("Add new AI provider configurations");
			},
		},
		update: {
			get label() {
				return t("Update");
			},
			get description() {
				return t("Edit AI provider settings and custom providers");
			},
		},
		delete: {
			get label() {
				return t("Delete");
			},
			get description() {
				return t("Remove AI provider configurations");
			},
		},
	},
};

/** Resources that should be hidden from the custom role editor (better-auth internals) */
const HIDDEN_RESOURCES = ["organization", "invitation", "team", "ac"];

/** Predefined role presets with sensible permission defaults */
const ROLE_PRESETS: {
	name: string;
	label: string;
	description: string;
	permissions: Record<string, string[]>;
}[] = [
	{
		name: "viewer",
		get label() {
			return t("Viewer");
		},
		get description() {
			return t("Read-only access across all resources");
		},
		permissions: {
			service: ["read"],
			environment: ["read"],
			docker: ["read"],
			sshKeys: ["read"],
			gitProviders: ["read"],
			traefikFiles: ["read"],
			api: ["read"],
			volume: ["read"],
			deployment: ["read"],
			envVars: ["read"],
			projectEnvVars: ["read"],
			environmentEnvVars: ["read"],
			server: ["read"],
			registry: ["read"],
			certificate: ["read"],
			backup: ["read"],
			volumeBackup: ["read"],
			schedule: ["read"],
			domain: ["read"],
			destination: ["read"],
			notification: ["read"],
			tag: ["read"],
			member: ["read"],
			logs: ["read"],
			monitoring: ["read"],
			auditLog: ["read"],
		},
	},
	{
		name: "developer",
		get label() {
			return t("Developer");
		},
		get description() {
			return t("Deploy services, manage env vars, domains, and view logs");
		},
		permissions: {
			project: ["create"],
			service: ["create", "read"],
			environment: ["create", "read"],
			docker: ["read"],
			gitProviders: ["read"],
			api: ["read"],
			volume: ["read", "create", "delete"],
			deployment: ["read", "create", "cancel"],
			envVars: ["read", "write"],
			projectEnvVars: ["read"],
			environmentEnvVars: ["read"],
			domain: ["read", "create", "delete"],
			schedule: ["read", "create", "update", "delete"],
			logs: ["read"],
			monitoring: ["read"],
		},
	},
	{
		name: "deployer",
		get label() {
			return t("Deployer");
		},
		get description() {
			return t("Trigger and manage deployments only");
		},
		permissions: {
			service: ["read"],
			environment: ["read"],
			deployment: ["read", "create", "cancel"],
			logs: ["read"],
			monitoring: ["read"],
		},
	},
	{
		name: "devops",
		get label() {
			return t("DevOps");
		},
		get description() {
			return t(
				"Full infrastructure access: servers, registries, certs, backups, and deployments",
			);
		},
		permissions: {
			project: ["create", "delete"],
			service: ["create", "read", "delete"],
			environment: ["create", "read", "delete"],
			docker: ["read"],
			sshKeys: ["read", "create", "delete"],
			gitProviders: ["read", "create", "delete"],
			traefikFiles: ["read", "write"],
			api: ["read"],
			volume: ["read", "create", "delete"],
			deployment: ["read", "create", "cancel"],
			envVars: ["read", "write"],
			projectEnvVars: ["read", "write"],
			environmentEnvVars: ["read", "write"],
			server: ["read", "create", "delete", "terminal"],
			registry: ["read", "create", "delete"],
			certificate: ["read", "create", "delete"],
			backup: ["read", "create", "delete", "restore"],
			volumeBackup: ["read", "create", "update", "delete", "restore"],
			schedule: ["read", "create", "update", "delete"],
			domain: ["read", "create", "delete"],
			destination: ["read", "create", "delete"],
			notification: ["read", "create", "delete"],
			tag: ["read", "create", "update", "delete"],
			logs: ["read"],
			monitoring: ["read"],
			auditLog: ["read"],
			ai: ["read", "create", "update", "delete"],
		},
	},
];

const createRoleSchema = z.object({
	roleName: z
		.string()
		.min(1, "Role name is required")
		.max(50, "Role name must be 50 characters or less")
		.regex(
			/^[a-zA-Z0-9_-]+$/,
			"Only letters, numbers, hyphens, and underscores allowed",
		),
});

type CreateRoleSchema = z.infer<typeof createRoleSchema>;

export const ManageCustomRoles = () => {
	return (
		<Card className="h-full bg-sidebar p-1.5 sm:p-2.5 rounded-xl max-w-5xl mx-auto w-full">
			<div className="rounded-xl bg-background shadow-md">
				<CardHeader>
					<CardTitle className="text-xl flex flex-row gap-2">
						<ShieldCheck className="size-6 text-muted-foreground self-center" />
						{t("Custom Roles")}
					</CardTitle>
					<CardDescription>
						{t("Create and manage custom roles with fine-grained permissions")}
					</CardDescription>
				</CardHeader>
				<CardContent className="px-3 sm:px-6 border-t pt-6">
					<EnterpriseFeatureGate
						lockedProps={{
							title: t("Custom Roles"),
							description: t(
								"Custom roles with fine-grained permissions are part of Dokploy Enterprise. Add a valid license to create and assign custom roles.",
							),
							ctaLabel: t("Go to License"),
						}}
					>
						<CustomRolesContent />
					</EnterpriseFeatureGate>
				</CardContent>
			</div>
		</Card>
	);
};

interface HandleCustomRoleProps {
	roleName?: string;
	initialPermissions?: Record<string, string[]>;
	initialAllowedDomains?: string[];
	initialRequireHttps?: boolean;
	onSuccess: () => void;
}

function HandleCustomRole({
	roleName,
	initialPermissions,
	initialAllowedDomains,
	initialRequireHttps,
	onSuccess,
}: HandleCustomRoleProps) {
	const [open, setOpen] = useState(false);
	const [permissions, setPermissions] = useState<Record<string, string[]>>({});
	const [allowedDomainsText, setAllowedDomainsText] = useState("");
	const [requireHttps, setRequireHttps] = useState(false);
	const [domainsOpen, setDomainsOpen] = useState(false);
	const { data: statements } = api.customRole.getStatements.useQuery();
	const isEdit = !!roleName;

	const form = useForm<CreateRoleSchema>({
		defaultValues: { roleName: "" },
		resolver: zodResolver(createRoleSchema),
	});

	useEffect(() => {
		if (open) {
			setPermissions(initialPermissions ? { ...initialPermissions } : {});
			setAllowedDomainsText((initialAllowedDomains ?? []).join("\n"));
			setRequireHttps(initialRequireHttps ?? false);
			setDomainsOpen(!!initialAllowedDomains?.length);
			form.reset({ roleName: isEdit ? (roleName ?? "") : "" });
		}
	}, [open]);

	const { mutateAsync: createRole, isPending: isCreating } =
		api.customRole.create.useMutation();
	const { mutateAsync: updateRole, isPending: isUpdating } =
		api.customRole.update.useMutation();

	const visibleResources = statements
		? Object.entries(statements).filter(
				([key]) => !HIDDEN_RESOURCES.includes(key),
			)
		: [];

	const togglePermission = (resource: string, action: string) => {
		setPermissions((prev) => {
			const current = prev[resource] || [];
			const has = current.includes(action);
			return {
				...prev,
				[resource]: has
					? current.filter((a) => a !== action)
					: [...current, action],
			};
		});
	};

	const allowedDomains = [
		...new Set(
			allowedDomainsText
				.split("\n")
				.map((d) => d.trim().toLowerCase())
				.filter(Boolean),
		),
	];

	const handleSubmit = async (data: CreateRoleSchema) => {
		const domainRestriction = {
			allowedDomains,
			requireHttps: allowedDomains.length > 0 && requireHttps,
		};
		try {
			if (isEdit) {
				const newName = data.roleName !== roleName ? data.roleName : undefined;
				await updateRole({
					roleName: roleName!,
					newRoleName: newName,
					permissions,
					...domainRestriction,
				});
				toast.success(
					t('Role "{roleName}" updated', { roleName: newName ?? roleName }),
				);
			} else {
				await createRole({
					roleName: data.roleName,
					permissions,
					...domainRestriction,
				});
				toast.success(
					t('Role "{roleName}" created', { roleName: data.roleName }),
				);
			}
			if (!isEdit) {
				setOpen(false);
			}
			onSuccess();
		} catch (error) {
			let message = isEdit
				? t("Error updating role")
				: t("Error creating role");
			if (error instanceof Error) {
				try {
					const parsed = JSON.parse(error.message);
					if (Array.isArray(parsed) && parsed[0]?.message) {
						message = parsed[0].message;
					} else {
						message = error.message;
					}
				} catch {
					message = error.message;
				}
			}
			toast.error(message);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				{isEdit ? (
					<Button variant="outline" size="sm" className="h-7 text-xs">
						{t("Edit")}
					</Button>
				) : (
					<Button size="sm">
						<PlusIcon className="size-4 mr-1" />
						{t("Create Role")}
					</Button>
				)}
			</DialogTrigger>
			<DialogContent className="max-h-[85vh] sm:max-w-5xl overflow-y-auto space-y-2">
				<DialogHeader>
					<DialogTitle>
						{isEdit ? t("Edit Role") : t("Create Custom Role")}
					</DialogTitle>
					<DialogDescription>
						{isEdit
							? t("Update permissions for this role")
							: t("Define a new role with specific permissions")}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						id="handle-role-form"
						onSubmit={form.handleSubmit(handleSubmit)}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="roleName"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Role Name")}</FormLabel>
									<FormControl>
										<Input
											placeholder={t("e.g. developer, viewer, deployer")}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</form>
				</Form>
				{!isEdit && (
					<div className="space-y-2 mt-4">
						<p className="text-sm font-medium flex items-center gap-1.5">
							<Sparkles className="size-3.5 text-muted-foreground" />
							{t("Start from a preset")}
						</p>
						<div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
							{ROLE_PRESETS.map((preset) => (
								<button
									key={preset.name}
									type="button"
									className="rounded-lg border p-3 text-left hover:bg-muted/50 transition-colors cursor-pointer space-y-1"
									onClick={() => {
										form.setValue("roleName", preset.name);
										setPermissions({ ...preset.permissions });
									}}
								>
									<p className="text-sm font-medium">{preset.label}</p>
									<p className="text-xs text-muted-foreground leading-snug">
										{preset.description}
									</p>
								</button>
							))}
						</div>
					</div>
				)}
				<div className="rounded-lg border">
					<button
						type="button"
						className="flex w-full items-center gap-2 p-4 text-left text-sm font-medium"
						onClick={() => setDomainsOpen((v) => !v)}
					>
						<ChevronRight
							className={`size-4 text-muted-foreground transition-transform ${domainsOpen ? "rotate-90" : ""}`}
						/>
						<Globe className="size-4 text-muted-foreground" />
						{t("Domain restrictions")}
						{allowedDomains.length > 0 && (
							<span className="text-xs font-normal text-muted-foreground">
								({allowedDomains.length})
							</span>
						)}
					</button>
					{domainsOpen && (
						<div className="space-y-3 px-4 pb-4">
							<div className="space-y-1">
								<Label htmlFor="allowed-domains">{t("Allowed domains")}</Label>
								<p className="text-xs text-muted-foreground">
									{t(
										"Members can only use one-level subdomains under these wildcards (e.g.",
									)}{" "}
									<code>*.lab.example.com</code> {t("allows")}{" "}
									<code>app.lab.example.com</code>
									{t("). One per line. Leave empty for no restriction.")}
								</p>
							</div>
							<Textarea
								id="allowed-domains"
								placeholder="*.lab.example.com"
								className="font-mono text-sm"
								rows={3}
								value={allowedDomainsText}
								onChange={(e) => setAllowedDomainsText(e.target.value)}
							/>
							<div className="flex items-center justify-between gap-4">
								<div className="space-y-0.5">
									<Label htmlFor="require-https">{t("Require HTTPS")}</Label>
									<p className="text-xs text-muted-foreground">
										{t(
											"Domains created by these members must have HTTPS enabled.",
										)}
									</p>
								</div>
								<Switch
									id="require-https"
									checked={allowedDomains.length > 0 && requireHttps}
									disabled={allowedDomains.length === 0}
									onCheckedChange={setRequireHttps}
								/>
							</div>
							{allowedDomains.length > 0 && (
								<p className="text-xs text-muted-foreground">
									{t(
										"Traefik labels inside compose files are not validated. Roles with allowed domains cannot write Traefik files, use the server terminal or set Traefik labels.",
									)}
								</p>
							)}
						</div>
					)}
				</div>
				<PermissionEditor
					resources={visibleResources}
					permissions={permissions}
					onToggle={togglePermission}
				/>
				<DialogFooter>
					<Button
						isLoading={isEdit ? isUpdating : isCreating}
						form="handle-role-form"
						type="submit"
					>
						{isEdit ? t("Save Changes") : t("Create Role")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

const DefaultRoleSection = ({ customRoles }: { customRoles: string[] }) => {
	const utils = api.useUtils();
	const { data: auth } = api.user.get.useQuery();
	const { data: activeOrganization } = api.organization.active.useQuery();
	const { mutateAsync: updateOrganization, isPending: isUpdating } =
		api.organization.update.useMutation();
	const [selectedRole, setSelectedRole] = useState<string>();

	if (auth?.role !== "owner" || !activeOrganization) {
		return null;
	}

	const currentRole = activeOrganization.defaultRole ?? "member";
	const value = selectedRole ?? currentRole;

	const onSave = async () => {
		await updateOrganization({
			organizationId: activeOrganization.id,
			name: activeOrganization.name,
			logo: activeOrganization.logo ?? undefined,
			defaultRole: value,
		})
			.then(() => {
				toast.success(t("Default role updated"));
				utils.organization.active.invalidate();
			})
			.catch((error) => {
				toast.error(
					error instanceof Error
						? t(error.message)
						: t("Error updating default role"),
				);
			});
	};

	return (
		<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border bg-muted/20 p-4">
			<div className="space-y-0.5">
				<p className="text-sm font-medium">
					{t("Default role for new members")}
				</p>
				<p className="text-xs text-muted-foreground">
					{t(
						"Assigned automatically to users joining through SSO and preselected when creating invitations.",
					)}
				</p>
			</div>
			<div className="flex items-center gap-2">
				<Select value={value} onValueChange={setSelectedRole}>
					<SelectTrigger className="w-40">
						<SelectValue placeholder={t("Select a role")} />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="member">{t("Member")}</SelectItem>
						<SelectItem value="admin">{t("Admin")}</SelectItem>
						{customRoles.map((role) => (
							<SelectItem key={role} value={role}>
								{role}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Button
					size="sm"
					isLoading={isUpdating}
					disabled={value === currentRole}
					onClick={onSave}
				>
					{t("Save")}
				</Button>
			</div>
		</div>
	);
};

const CustomRolesContent = () => {
	const {
		data: customRoles,
		isPending,
		refetch,
	} = api.customRole.all.useQuery();
	const { mutateAsync: deleteRole } = api.customRole.remove.useMutation();

	const handleDelete = async (roleName: string) => {
		try {
			await deleteRole({ roleName });
			toast.success(t('Role "{roleName}" deleted', { roleName }));
			refetch();
		} catch (error) {
			let message = t("Error deleting role");
			if (error instanceof Error) {
				try {
					const parsed = JSON.parse(error.message);
					message =
						Array.isArray(parsed) && parsed[0]?.message
							? parsed[0].message
							: error.message;
				} catch {
					message = error.message;
				}
			}
			toast.error(message);
		}
	};

	if (isPending) {
		return (
			<div className="flex flex-row gap-2 items-center justify-center text-sm text-muted-foreground min-h-[15vh]">
				<span>{t("Loading...")}</span>
				<Loader2 className="animate-spin size-4" />
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<DefaultRoleSection
				customRoles={customRoles?.map((role) => role.role) ?? []}
			/>
			<div className="flex justify-end">
				<HandleCustomRole onSuccess={refetch} />
			</div>

			{customRoles?.length === 0 ? (
				<div className="flex flex-col items-center gap-3 min-h-[15vh] justify-center text-center py-8">
					<div className="rounded-full bg-muted p-4">
						<ShieldCheck className="size-7 text-muted-foreground" />
					</div>
					<div className="space-y-1">
						<p className="text-sm font-medium">{t("No custom roles yet")}</p>
						<p className="text-xs text-muted-foreground">
							{t(
								"Create a role to define fine-grained access for your team members.",
							)}
						</p>
					</div>
				</div>
			) : (
				<div className="grid gap-3">
					{customRoles?.map((role) => {
						const totalPermissions = Object.values(role.permissions).flat()
							.length;
						const enabledResources = Object.entries(role.permissions).filter(
							([, actions]) => (actions as string[]).length > 0,
						);
						return (
							<div
								key={role.role}
								className="rounded-lg border bg-muted/20 p-4 space-y-3"
							>
								<div className="flex items-start justify-between gap-2">
									<div className="flex items-center gap-2.5 min-w-0">
										<div className="rounded-md bg-primary/10 p-1.5 shrink-0">
											<ShieldCheck className="size-4 text-primary" />
										</div>
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<p className="font-semibold text-sm truncate">
													{role.role}
												</p>
												{role.memberCount > 0 && (
													<MembersBadge
														roleName={role.role}
														count={role.memberCount}
													/>
												)}
											</div>
											<p className="text-xs text-muted-foreground">
												{pluralize(enabledResources.length, "resource")} ·{" "}
												{pluralize(totalPermissions, "permission")}
											</p>
										</div>
									</div>
									<div className="flex items-center gap-1.5 shrink-0">
										<HandleCustomRole
											roleName={role.role}
											initialPermissions={role.permissions}
											initialAllowedDomains={role.allowedDomains}
											initialRequireHttps={role.requireHttps}
											onSuccess={refetch}
										/>
										<DialogAction
											title={t("Delete Role")}
											description={
												<div className="space-y-3">
													{role.memberCount > 0 && (
														<AlertBlock type="error">
															<strong>
																{role.memberCount} {t("member")}
																{role.memberCount !== 1 ? t("s are") : t(" is")}{" "}
																{t("currently assigned")}
															</strong>{" "}
															{t(
																"to this role. Reassign them before deleting.",
															)}
														</AlertBlock>
													)}
													<span>
														{t("Are you sure you want to delete the")}{" "}
														<strong>"{role.role}"</strong>{" "}
														{t("role? This action cannot be undone.")}
													</span>
												</div>
											}
											disabled={role.memberCount > 0}
											type="destructive"
											onClick={() => handleDelete(role.role)}
										>
											<Button variant="ghost" size="icon" className="h-7 w-7">
												<TrashIcon className="size-3.5 text-red-500" />
											</Button>
										</DialogAction>
									</div>
								</div>

								{enabledResources.length > 0 && (
									<div className="flex flex-wrap gap-1.5 pt-1 border-t">
										{enabledResources.map(([resource, actions]) => (
											<div
												key={resource}
												className="flex items-center gap-1 rounded-md bg-background border px-2 py-1"
											>
												<span className="text-xs font-medium text-foreground">
													{RESOURCE_META[resource]?.label || resource}
												</span>
												<span className="text-muted-foreground text-xs">·</span>
												<span className="text-xs text-muted-foreground">
													{(actions as string[])
														.map((a) => ACTION_META[resource]?.[a]?.label || a)
														.join(", ")}
												</span>
											</div>
										))}
									</div>
								)}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
};

function MembersBadge({
	roleName,
	count,
}: {
	roleName: string;
	count: number;
}) {
	const [open, setOpen] = useState(false);
	const { data: members, isLoading } = api.customRole.membersByRole.useQuery(
		{ roleName },
		{ enabled: open },
	);
	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground hover:bg-muted/80 transition-colors cursor-pointer"
				>
					<Users className="size-3" />
					{count}
				</button>
			</PopoverTrigger>
			<PopoverContent className="w-64 p-2" align="start">
				<p className="text-xs font-medium text-muted-foreground mb-2 px-1">
					{t("Assigned members")}
				</p>
				{isLoading ? (
					<div className="flex items-center justify-center py-4">
						<Loader2 className="size-4 animate-spin text-muted-foreground" />
					</div>
				) : members && members.length > 0 ? (
					<ul className="space-y-1">
						{members.map((m) => (
							<li
								key={m.id}
								className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50"
							>
								<div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
									{(m.firstName?.[0] || m.email?.[0] || "?").toUpperCase()}
								</div>
								<div className="min-w-0">
									{(m.firstName || m.lastName) && (
										<p className="text-xs font-medium truncate">
											{[m.firstName, m.lastName].filter(Boolean).join(" ")}
										</p>
									)}
									<p className="text-xs text-muted-foreground truncate">
										{m.email}
									</p>
								</div>
							</li>
						))}
					</ul>
				) : (
					<p className="text-xs text-muted-foreground px-1 py-2">
						{t("No members found.")}
					</p>
				)}
			</PopoverContent>
		</Popover>
	);
}

/** Reusable permission toggle grid with descriptions */
function PermissionEditor({
	resources,
	permissions,
	onToggle,
}: {
	resources: [string, readonly string[]][];
	permissions: Record<string, string[]>;
	onToggle: (resource: string, action: string) => void;
}) {
	return (
		<div className="space-y-3 mt-4">
			<p className="text-sm font-medium">{t("Permissions")}</p>
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
				{resources.map(([resource, actions]) => {
					const meta = RESOURCE_META[resource];
					return (
						<div key={resource} className="rounded-lg border p-3 space-y-3">
							<div>
								<p className="text-sm font-medium">{meta?.label || resource}</p>
								{meta?.description && (
									<p className="text-xs text-muted-foreground">
										{meta.description}
									</p>
								)}
							</div>
							<div className="flex flex-col gap-2">
								{actions.map((action) => {
									const actionMeta = ACTION_META[resource]?.[action];
									return (
										<div
											key={action}
											className="flex items-center gap-3 cursor-pointer rounded-md border p-2 hover:bg-muted/50 transition-colors"
											onClick={() => onToggle(resource, action)}
										>
											<Switch
												checked={
													permissions[resource]?.includes(action) ?? false
												}
												onCheckedChange={() => onToggle(resource, action)}
											/>
											<div className="flex flex-col">
												<span className="text-xs font-medium">
													{actionMeta?.label || action}
												</span>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
