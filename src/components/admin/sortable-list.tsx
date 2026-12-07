"use client";

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface SortableItem {
  id: string;
}

interface SortableRowProps<T extends SortableItem> {
  item: T;
  renderItem: (item: T) => React.ReactNode;
}

function SortableRow<T extends SortableItem>({
  item,
  renderItem,
}: SortableRowProps<T>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-lg border border-white/10 bg-[#111114] px-3 py-3 transition-colors",
        isDragging && "z-20 border-champagne/60 bg-[#17171B] shadow-xl",
      )}
    >
      <button
        type="button"
        aria-label="Drag to reorder"
        className="cursor-grab rounded p-1 text-stone-muted hover:bg-white/5 hover:text-alabaster active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">{renderItem(item)}</div>
    </div>
  );
}

interface SortableListProps<T extends SortableItem> {
  items: T[];
  onReorder: (orderedItems: T[]) => void;
  renderItem: (item: T) => React.ReactNode;
  emptyState?: React.ReactNode;
}

export function SortableList<T extends SortableItem>({
  items,
  onReorder,
  renderItem,
  emptyState,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-white/12 p-10 text-center text-sm text-stone-muted">
        {emptyState ?? "No items created yet."}
      </div>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove(items, oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {items.map((item) => (
            <SortableRow key={item.id} item={item} renderItem={renderItem} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

