export const OPERATION_TYPES = {
  RECEIPT: "receipt",
  DELIVERY: "delivery",
  TRANSFER: "transfer",
  ADJUSTMENT: "adjustment",
};
export const OPERATION_STATUS = {
  DRAFT: "draft",
  WAITING: "waiting",
  READY: "ready",
  DONE: "done",
  CANCELED: "canceled",
};
export const OPERATION_PREFIXES = {
  receipt: "WH/IN",
  delivery: "WH/OUT",
  transfer: "WH/INT",
  adjustment: "WH/ADJ",
};
export const USER_ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  USER: "user",
};
