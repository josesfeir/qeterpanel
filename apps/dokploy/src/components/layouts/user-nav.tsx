import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ChevronsUpDown } from "lucide-react";
import { startTour } from "~/components/progress-tree/ori-tour";
import { openTree } from "~/components/progress-tree/tree-data";
import { resetPostHog } from "~/components/shared/analytics";
import { RoleSeal, roleNickname } from "~/components/shared/role-seal";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { LanguageMenu } from "~/components/ui/language-menu";
import { authClient } from "~/lib/auth-client";
import { useT } from "~/lib/i18n";
import { getFallbackAvatarInitials } from "~/lib/utils";
import { api } from "~/utils/api";
import { ModeToggle } from "../ui/modeToggle";
import { SidebarMenuButton } from "../ui/sidebar";

const _AUTO_CHECK_UPDATES_INTERVAL_MINUTES = 7;

export const UserNav = () => {
	const t = useT();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { data } = api.user.get.useQuery();
	const { data: permissions } = api.user.getPermissions.useQuery();
	const { data: isCloud } = api.settings.isCloud.useQuery();

	// const { mutateAsync } = api.auth.logout.useMutation();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<SidebarMenuButton
					size="lg"
					className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
				>
					{data && <RoleSeal role={data.role} size={32} />}
					<div className="grid flex-1 text-left text-sm leading-tight transition-opacity duration-200 ease-linear group-data-[collapsible=icon]:opacity-0">
						<span className="truncate font-semibold group-data-[collapsible=icon]:text-clip">
							{data?.user?.firstName?.trim() || data?.user?.email}
						</span>
						{data && (
							<span className="truncate text-xs group-data-[collapsible=icon]:text-clip">
								<span className="capitalize">{t(data.role)}</span>
								<span className="text-[#b5a078]">
									{" "}
									· {roleNickname(data.role)}
								</span>
							</span>
						)}
					</div>
					<ChevronsUpDown className="ml-auto size-4 transition-opacity duration-200 ease-linear group-data-[collapsible=icon]:opacity-0" />
				</SidebarMenuButton>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
				side="bottom"
				align="end"
				sideOffset={4}
			>
				<div className="flex items-center justify-between gap-1 px-2 py-1.5">
					<Avatar className="h-8 w-8 rounded-lg">
						<AvatarImage
							className="object-cover"
							src={data?.user?.image || ""}
							alt={data?.user?.image || ""}
						/>
						<AvatarFallback className="rounded-lg">
							{getFallbackAvatarInitials(
								`${data?.user?.firstName} ${data?.user?.lastName}`.trim(),
							)}
						</AvatarFallback>
					</Avatar>
					<DropdownMenuLabel className="flex min-w-0 flex-1 flex-col break-words">
						{t("My Account")}
						<span className="text-xs font-normal text-muted-foreground">
							{data?.user?.email}
						</span>
					</DropdownMenuLabel>
					<ModeToggle />
				</div>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						className="cursor-pointer"
						onClick={() => {
							navigate({ to: "/dashboard/settings/profile" });
						}}
					>
						{t("Profile")}
					</DropdownMenuItem>
					<DropdownMenuItem
						className="cursor-pointer"
						onClick={() => {
							navigate({ to: "/dashboard/home" });
						}}
					>
						{t("Projects")}
					</DropdownMenuItem>
					{!isCloud ? (
						<>
							{permissions?.monitoring.read && permissions?.docker.read && (
								<DropdownMenuItem
									className="cursor-pointer"
									onClick={() => {
										navigate({ to: "/dashboard/monitoring" });
									}}
								>
									{t("Monitoring")}
								</DropdownMenuItem>
							)}
							{permissions?.traefikFiles.read && (
								<DropdownMenuItem
									className="cursor-pointer"
									onClick={() => {
										navigate({ to: "/dashboard/traefik" });
									}}
								>
									Traefik
								</DropdownMenuItem>
							)}
							{permissions?.docker.read && (
								<DropdownMenuItem
									className="cursor-pointer"
									onClick={() => {
										navigate({ to: "/dashboard/docker" });
									}}
								>
									Docker
								</DropdownMenuItem>
							)}
						</>
					) : (
						permissions?.organization.update && (
							<DropdownMenuItem
								className="cursor-pointer"
								onClick={() => {
									navigate({ to: "/dashboard/settings/servers" });
								}}
							>
								{t("Servers")}
							</DropdownMenuItem>
						)
					)}
				</DropdownMenuGroup>
				{isCloud && data?.role === "owner" && (
					<DropdownMenuItem
						className="cursor-pointer"
						onClick={() => {
							navigate({ to: "/dashboard/settings/billing" });
						}}
					>
						{t("Billing")}
					</DropdownMenuItem>
				)}
				<DropdownMenuSeparator />
				{(data?.role === "owner" || data?.role === "admin") && (
					<DropdownMenuItem className="cursor-pointer" onClick={openTree}>
						{t("Your Tree")}
					</DropdownMenuItem>
				)}
				<DropdownMenuItem className="cursor-pointer" onClick={startTour}>
					{t("Tour with Orí")}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<LanguageMenu />
				<DropdownMenuItem
					className="cursor-pointer"
					onClick={async () => {
						await authClient.signOut();
						resetPostHog();
						queryClient.clear();
						await navigate({ to: "/" });
						// await mutateAsync().then(() => {
						// 	router.push("/");
						// });
					}}
				>
					{t("Log out")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
