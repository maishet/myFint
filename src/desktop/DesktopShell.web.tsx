import { ArrowLeftRight, ChartColumn, CreditCard, House, Plus, Settings, Wallet } from "@tamagui/lucide-icons-2";
import { usePathname, useRouter, type Href } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View, XStack, YStack } from "tamagui";
import { RecordSheet } from "../components/RecordSheet";
import { fontFace } from "../theme/typography";
import { BrandSymbol } from "../ui/BrandSymbol";
import { FText } from "../ui/FText";
import { useDesktop } from "../ui/useDesktop";
import type { DesktopShellProps } from "./DesktopShell";
import { TAB_PATHS, sectionOf, type DesktopSection } from "./sections";

const SIDEBAR_WIDTH = 232;

const ITEMS: { key: DesktopSection; href: Href; label: string; icon: typeof House }[] = [
  { key: "dashboard", href: "/(tabs)/dashboard", label: "tabs.dashboard", icon: House },
  { key: "movements", href: "/(tabs)/movements", label: "tabs.movements", icon: ArrowLeftRight },
  { key: "debts", href: "/(tabs)/debts", label: "tabs.payments", icon: CreditCard },
  { key: "reports", href: "/(tabs)/reports", label: "tabs.reports", icon: ChartColumn },
  { key: "accounts", href: "/accounts", label: "tabs.accounts", icon: Wallet },
];

/**
 * Escritorio: menú fijo a la izquierda en toda la app (reemplaza a la barra de abajo) y la pantalla a su lado. La
 * columna de la pantalla se dibuja siempre en el mismo lugar del árbol para no volver a montarla al cambiar el tamaño.
 */
export function DesktopShell({ enabled, children }: DesktopShellProps) {
  const { desktop } = useDesktop();
  const pathname = usePathname();
  // En `/` va la pantalla de carga, a pantalla completa.
  const visible = desktop && enabled && pathname !== "/";
  return (
    <XStack flex={1}>
      {visible ? <Sidebar pathname={pathname} /> : null}
      <YStack key="screen" flex={1} minW={0}>
        {children}
      </YStack>
    </XStack>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [recordOpen, setRecordOpen] = useState(false);
  // El formulario de movimiento se abre encima de la pantalla: el menú sigue marcando la de abajo.
  const [section, setSection] = useState<DesktopSection | null>(() => sectionOf(pathname) ?? null);
  const current = sectionOf(pathname);
  if (current !== undefined && current !== section) setSection(current);

  const go = (href: Href, path: string) => {
    if (pathname === path) return;
    // Desde una pantalla apilada se vuelve a la de destino en lugar de seguir apilando (y su aviso de cambios sin
    // guardar sigue funcionando).
    if (!TAB_PATHS.includes(pathname)) router.dismissTo(href);
    else if (TAB_PATHS.includes(path)) router.navigate(href);
    else router.push(href);
  };

  return (
    <YStack role="navigation" width={SIDEBAR_WIDTH} bg="$canvas" borderRightWidth={1} borderColor="$line" px={14} pt={24} pb={16} gap={4}>
      <XStack items="center" gap={10} px={8} mb={20}>
        <BrandSymbol size={34} tile />
        <FText style={{ fontFamily: fontFace.display[700], fontSize: 20, lineHeight: 26, letterSpacing: -0.4 }}>My Fint</FText>
      </XStack>

      <XStack
        role="button"
        tabIndex={0}
        aria-label={t("home.record.fab")}
        onPress={() => setRecordOpen(true)}
        height={48}
        mb={16}
        gap={8}
        items="center"
        justify="center"
        rounded={16}
        bg="$brand"
        cursor="pointer"
        hoverStyle={{ opacity: 0.9 }}
        pressStyle={{ opacity: 0.8 }}
        focusVisibleStyle={{ outlineWidth: 2, outlineStyle: "solid", outlineColor: "$ink", outlineOffset: 2 }}
      >
        <Plus size={20} color="$onBrand" strokeWidth={2.6} />
        <FText color="$onBrand" style={{ fontFamily: fontFace.display[700], fontSize: 15, lineHeight: 20 }}>
          {t("home.record.short")}
        </FText>
      </XStack>

      {ITEMS.map((item) => (
        <NavItem key={item.key} icon={item.icon} label={t(item.label)} active={section === item.key} onPress={() => go(item.href, `/${item.key}`)} />
      ))}
      <View flex={1} />
      <NavItem icon={Settings} label={t("home.more.settings")} active={section === "settings"} onPress={() => go("/settings", "/settings")} />

      <RecordSheet open={recordOpen} onClose={() => setRecordOpen(false)} />
    </YStack>
  );
}

function NavItem({ icon: Icon, label, active, onPress }: { icon: typeof House; label: string; active: boolean; onPress: () => void }) {
  return (
    <XStack
      role="link"
      tabIndex={0}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      onPress={onPress}
      height={44}
      px={12}
      gap={12}
      items="center"
      rounded={14}
      bg={active ? "$surface" : "transparent"}
      cursor="pointer"
      hoverStyle={{ bg: "$surface" }}
      focusVisibleStyle={{ outlineWidth: 2, outlineStyle: "solid", outlineColor: "$ink", outlineOffset: -2 }}
    >
      <Icon size={20} color={active ? "$ink" : "$inkMuted"} strokeWidth={active ? 2.3 : 1.9} />
      <FText tone={active ? "ink" : "inkMuted"} style={{ fontFamily: active ? fontFace.display[700] : fontFace.sans[600], fontSize: 15, lineHeight: 20 }}>
        {label}
      </FText>
    </XStack>
  );
}
