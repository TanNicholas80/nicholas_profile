"use client";

import { useMemo, useState, useTransition } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Archive,
  CheckCheck,
  Copy,
  Eye,
  Mail,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MessageStatus, type ContactMessage } from "@prisma/client";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/server/actions/messages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

const STATUS_BADGE: Record<
  MessageStatus,
  { label: string; variant: "accent" | "secondary" | "success" | "outline" }
> = {
  UNREAD: { label: "Unread", variant: "accent" },
  READ: { label: "Read", variant: "secondary" },
  REPLIED: { label: "Replied", variant: "success" },
  ARCHIVED: { label: "Archived", variant: "outline" },
};

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [statusFilter, setStatusFilter] = useState<MessageStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState<ContactMessage | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return messages.filter((msg) => {
      if (statusFilter !== "ALL" && msg.status !== statusFilter) return false;
      if (!query) return true;
      return (
        msg.name.toLowerCase().includes(query) ||
        msg.email.toLowerCase().includes(query) ||
        msg.subject.toLowerCase().includes(query) ||
        msg.message.toLowerCase().includes(query)
      );
    });
  }, [messages, statusFilter, search]);

  const handleStatusChange = (msg: ContactMessage, nextStatus: MessageStatus) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m)),
    );
    if (selected?.id === msg.id) {
      setSelected({ ...msg, status: nextStatus });
    }
    startTransition(async () => {
      const res = await updateMessageStatusAction(msg.id, nextStatus);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Status updated.");
    });
  };

  const openMessage = (msg: ContactMessage) => {
    setSelected(msg);
    if (msg.status === MessageStatus.UNREAD) {
      handleStatusChange(msg, MessageStatus.READ);
    }
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteMessageAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== target.id));
      if (selected?.id === target.id) setSelected(null);
      setDeleting(null);
      toast.success("Message deleted.");
    });
  };

  const columns = useMemo<ColumnDef<ContactMessage>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Sender",
        cell: ({ row }) => (
          <div className="min-w-[160px]">
            <p className="font-medium text-alabaster">{row.original.name}</p>
            <p className="text-xs text-stone-muted">{row.original.email}</p>
          </div>
        ),
      },
      {
        accessorKey: "subject",
        header: "Subject",
        cell: ({ row }) => (
          <div className="max-w-md">
            <p className="truncate font-medium text-alabaster">
              {row.original.subject}
            </p>
            <p className="truncate text-xs text-stone-muted">
              {row.original.message}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const cfg = STATUS_BADGE[row.original.status];
          return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
        },
      },
      {
        accessorKey: "createdAt",
        header: "Received",
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-mono text-xs text-stone-muted">
            {new Date(row.original.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              title="Open message"
              onClick={() => openMessage(row.original)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Delete message"
              className="text-red-400 hover:bg-red-500/10"
              onClick={() => setDeleting(row.original)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected],
  );

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "UNREAD", "READ", "REPLIED", "ARCHIVED"] as const).map((st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
            >
              {st === "ALL" ? `All (${messages.length})` : STATUS_BADGE[st].label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender or subject..."
            className="pl-9"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#111114]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#0C0C0F] text-xs uppercase tracking-wider text-stone-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-medium">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-white/8">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-sm text-stone-muted"
                >
                  No messages match the current filter.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                  onClick={() => openMessage(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-4 py-3"
                      onClick={(e) => {
                        if (cell.column.id === "actions") e.stopPropagation();
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_BADGE[selected.status].variant}>
                    {STATUS_BADGE[selected.status].label}
                  </Badge>
                  <span className="font-mono text-xs text-stone-muted">
                    {new Date(selected.createdAt).toLocaleString("en-US")}
                  </span>
                </div>
                <DialogTitle className="pt-1">{selected.subject}</DialogTitle>
                <DialogDescription>
                  From {selected.name} &lt;{selected.email}&gt;
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-md border border-white/10 bg-[#0C0C0F] p-4 text-sm leading-relaxed whitespace-pre-wrap text-alabaster">
                {selected.message}
              </div>

              <DialogFooter className="justify-between">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      void navigator.clipboard.writeText(selected.email);
                      toast.success("Email address copied.");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Email
                  </Button>
                  <Button type="button" size="sm" variant="outline" asChild>
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(
                        `Re: ${selected.subject}`,
                      )}`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Reply via Email
                    </a>
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={isPending}
                    onClick={() => handleStatusChange(selected, MessageStatus.REPLIED)}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark Replied
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleStatusChange(selected, MessageStatus.ARCHIVED)}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete message from ${deleting?.name ?? ""}?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

