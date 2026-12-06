"use client";

import { logContactClick } from "@/lib/queries";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

/**
 * The WhatsApp button on a place inside a "mejores" guide. Same single
 * "whatsapp" contact-click log as the category-page card button, without
 * the card's extra "¿Tienes hambre?" line, so the guide stays compact.
 */
export function GuideWhatsApp({
  restaurantId,
  restaurantName,
  href,
}: {
  restaurantId: string;
  restaurantName: string;
  href: string;
}) {
  return (
    <a
      className="whatsapp-btn gp-btn gp-btn-wa"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${restaurantName}`}
      onClick={() => logContactClick(restaurantId, "whatsapp")}
    >
      <WhatsAppIcon className="whatsapp-icon" />
      WhatsApp
    </a>
  );
}
