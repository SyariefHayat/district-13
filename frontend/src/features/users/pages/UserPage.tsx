import * as React from "react";
import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { UserHeader } from "../components/UserHeader";
import { UserStatsCards } from "../components/UserStatsCards";
import { UserTable } from "../components/UserTable";
import { UserPasswordDialog } from "../components/UserPasswordDialog";
import { useUserData } from "../hooks/useUserData";
import type { UserItem } from "../data/userData";

export default function UserPage() {
  const navigate = useNavigate();
  const {
    users,
    currentUser,
    isLoading,
    error,
    refetch,
    updateUser,
    toggleUserStatus,
    deleteUser,
    deleteMultiple,
  } = useUserData();

  const [passwordDialogOpen, setPasswordDialogOpen] = React.useState(false);
  const [passwordTargetUser, setPasswordTargetUser] =
    React.useState<UserItem | null>(null);

  const handleOpenAdd = () => {
    navigate("/dashboard/users/new");
  };

  const handleOpenEdit = (user: UserItem) => {
    navigate(`/dashboard/users/${user.id}/edit`);
  };

  const handleOpenChangePassword = (user: UserItem) => {
    setPasswordTargetUser(user);
    setPasswordDialogOpen(true);
  };

  const handleExport = (selectedUsers?: UserItem[]) => {
    const listToExport =
      selectedUsers && selectedUsers.length > 0 ? selectedUsers : users;

    if (!listToExport.length) {
      toast.add({ title: "Tidak ada data pengguna untuk diekspor" });
      return;
    }

    const exportData = listToExport.map((u) => ({
      ID: u.id,
      Username: u.username,
      Peran: u.role,
      Status: u.isActive ? "Active" : "Inactive",
      "Tanggal Dibuat": u.createdAt,
      "Terakhir Diperbarui": u.updatedAt,
    }));

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.add({
      title: `Berhasil mengekspor ${listToExport.length} pengguna`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <UserHeader
        onExport={() => handleExport()}
        onAddUser={handleOpenAdd}
        syncError={error}
        onSync={() => void refetch()}
      />

      <UserStatsCards users={users} isLoading={isLoading} />

      <UserTable
        users={users}
        isLoading={isLoading}
        currentUserId={currentUser?.username}
        currentUserRole={currentUser?.role}
        onToggleStatus={toggleUserStatus}
        onEditUser={handleOpenEdit}
        onChangePassword={handleOpenChangePassword}
        onDeleteUser={deleteUser}
        onDeleteMultiple={deleteMultiple}
        onExport={handleExport}
      />

      <UserPasswordDialog
        open={passwordDialogOpen}
        onOpenChange={setPasswordDialogOpen}
        user={passwordTargetUser}
        onSubmit={async (userId, newPassword) => {
          return await updateUser(userId, { password: newPassword });
        }}
      />
    </div>
  );
}
