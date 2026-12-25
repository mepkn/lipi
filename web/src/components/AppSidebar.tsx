import { useEffect, useRef } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useMoves } from "@/hooks/use-moves";
import { featureAnchor, goToAnchor } from "@/lib/anchors";
import type { Outline } from "@/lib/types";
import { Logo } from "./Logo";
import { SortableItem, SortableList } from "./SortableList";

type Props = {
  outline: Outline | undefined;
  activeSection: string | null;
  activeFeature: string | null;
  /** Shows handles to drag sections, and the open section's features, into a new order. */
  canEdit: boolean;
};

/** Drag handles sit at the right end of a row, over its link. */
const handle = "absolute top-0.5 right-0.5 size-6";

/**
 * Section list with the current section's features expanded. On phones the same
 * sidebar is a drawer (shadcn Sidebar switches to a Sheet), closed after a jump.
 */
export function AppSidebar({ outline, activeSection, activeFeature, canEdit }: Props) {
  const { isMobile, setOpenMobile } = useSidebar();
  const { moveSection, moveFeature } = useMoves();
  const contentRef = useRef<HTMLDivElement>(null);

  // Keep the active entry in view as the page scrolls.
  useEffect(() => {
    contentRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [activeSection, activeFeature]);

  function jump(event: React.MouseEvent, id: string) {
    event.preventDefault();
    if (isMobile) setOpenMobile(false);
    goToAnchor(id);
  }

  return (
    <Sidebar>
      <SidebarHeader className="h-14 flex-row items-center border-b px-4">
        <Logo />
      </SidebarHeader>
      <SidebarContent ref={contentRef}>
        <SidebarGroup>
          <SidebarGroupLabel>Contents</SidebarGroupLabel>
          <SidebarMenu>
            {outline === undefined ? (
              Array.from({ length: 10 }, (_, i) => (
                <SidebarMenuItem key={i}>
                  <SidebarMenuSkeleton />
                </SidebarMenuItem>
              ))
            ) : (
              <SortableList
                ids={outline.map((s) => s._id)}
                disabled={!canEdit}
                onMove={(from, to) => moveSection(outline[from]._id, to)}
              >
                {outline.map((section) => {
                  const open = section.slug === activeSection;
                  return (
                    <SortableItem key={section._id} id={section._id} label={section.title} as={SidebarMenuItem} handleClassName={handle}>
                      {(dragHandle) => (
                        <>
                          <SidebarMenuButton
                            isActive={open && !activeFeature}
                            className={dragHandle ? "pr-8" : undefined}
                            render={<a href={`#${section.slug}`} onClick={(e) => jump(e, section.slug)} />}
                          >
                            <span className={open ? "font-medium text-sidebar-foreground" : undefined}>{section.title}</span>
                          </SidebarMenuButton>
                          {dragHandle}
                          {open && section.features.length > 0 && (
                            <SidebarMenuSub className={canEdit ? "mr-0 pr-0" : undefined}>
                              <SortableList
                                ids={section.features.map((f) => f._id)}
                                disabled={!canEdit}
                                onMove={(from, to) => moveFeature(section.features[from]._id, to)}
                              >
                                {section.features.map((feature) => {
                                  const id = featureAnchor(section.slug, feature.slug);
                                  return (
                                    <SortableItem
                                      key={feature._id}
                                      id={feature._id}
                                      label={feature.title}
                                      as={SidebarMenuSubItem}
                                      handleClassName={handle}
                                    >
                                      {(dragHandle) => (
                                        <>
                                          <SidebarMenuSubButton
                                            isActive={id === activeFeature}
                                            className={dragHandle ? "pr-8" : undefined}
                                            render={<a href={`#${id}`} onClick={(e) => jump(e, id)} />}
                                          >
                                            {feature.title}
                                          </SidebarMenuSubButton>
                                          {dragHandle}
                                        </>
                                      )}
                                    </SortableItem>
                                  );
                                })}
                              </SortableList>
                            </SidebarMenuSub>
                          )}
                        </>
                      )}
                    </SortableItem>
                  );
                })}
              </SortableList>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
