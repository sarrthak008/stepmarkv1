export type NotificationEventId =
  | "new_enquiry"
  | "new_booking"
  | "booking_cancelled"
  | "new_review"
  | "low_seats"
  | "new_user"
  | "trip_published";

export type NotificationEvent = {
  id: NotificationEventId;
  label: string;
  titleTemplate: string;
  bodyTemplate: string;
  icon: string;
  defaultEnabled: boolean;
};

export const notificationEvents: NotificationEvent[] = [
  {
    id: "new_enquiry",
    label: "New enquiry",
    titleTemplate: "New enquiry from {name}",
    bodyTemplate: "{details} — {contact}",
    icon: "RiMailLine",
    defaultEnabled: true,
  },
  {
    id: "new_booking",
    label: "New booking",
    titleTemplate: "New booking: {trip}",
    bodyTemplate: "{seats} seat(s) by {name} · {total}",
    icon: "RiCalendarCheckLine",
    defaultEnabled: true,
  },
  {
    id: "booking_cancelled",
    label: "Booking cancelled",
    titleTemplate: "Booking cancelled: {trip}",
    bodyTemplate: "Booking {reference} was cancelled by {name}.",
    icon: "RiCloseCircleLine",
    defaultEnabled: true,
  },
  {
    id: "new_review",
    label: "New review",
    titleTemplate: "New {rating}-star review",
    bodyTemplate: "{name} reviewed {trip}.",
    icon: "RiStarLine",
    defaultEnabled: true,
  },
  {
    id: "low_seats",
    label: "Low seats",
    titleTemplate: "Low seats on {trip}",
    bodyTemplate: "Only {seats} seat(s) left for {date}.",
    icon: "RiAlertLine",
    defaultEnabled: true,
  },
  {
    id: "new_user",
    label: "New user",
    titleTemplate: "New user registered",
    bodyTemplate: "{name} joined StepMark.",
    icon: "RiUserAddLine",
    defaultEnabled: false,
  },
  {
    id: "trip_published",
    label: "Trip published",
    titleTemplate: "Trip published: {trip}",
    bodyTemplate: "{trip} is now live on the website.",
    icon: "RiRocketLine",
    defaultEnabled: true,
  },
];

export const renderNotificationTemplate = (
  template: string,
  values: Record<string, string | number>,
): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
