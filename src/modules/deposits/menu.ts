export const depositsMenu = [
  {
    key: "deposits",
    label: "Deposits (জমা)",
    icon: "landmark",
    roles: ["admin", "cashier", "super_admin"],
    children: [
      {
        key: "deposits_overview",
        label: "Overview",
        path: "/deposits",
        icon: "layout-dashboard",
        roles: ["admin", "cashier", "super_admin"],
      },
      {
        key: "deposits_entry",
        label: "নতুন জমা (Entry)",
        path: "/deposits/entry",
        icon: "plus-circle",
        roles: ["admin", "cashier", "super_admin"],
      },
      {
        key: "deposits_history",
        label: "জমা হিস্টরি",
        path: "/deposits/history",
        icon: "file-text",
        roles: ["admin", "cashier", "super_admin"],
      },
    ],
  },
];

export default depositsMenu;
