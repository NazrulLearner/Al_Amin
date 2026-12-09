export const assetsMenu = [
  {
    key: "assets",
    label: "Assets",
    icon: "home",
    roles: ["admin", "super_admin"],
    children: [
      {
        key: "assets_register",
        label: "Assets Register",
        path: "/assets/register",
        icon: "home",
        roles: ["admin", "super_admin"],
      },
      {
        key: "asset_categories",
        label: "Asset Categories",
        path: "/assets/categories",
        icon: "folder",
        roles: ["admin", "super_admin"],
      },
      {
        key: "assets_history",
        label: "Assets History",
        path: "/assets/history",
        icon: "clock",
        roles: ["admin", "super_admin"],
      },
    ],
  },
];

export default assetsMenu;
