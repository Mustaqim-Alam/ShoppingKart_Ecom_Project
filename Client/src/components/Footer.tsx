import { Link } from "react-router-dom";
import { Logo } from "./Header";

const columns = [
  {
    title: "Shop",
    links: [
      { to: "/search", label: "All products" },
      { to: "/search?sort=asc", label: "Lowest prices" },
      { to: "/cart", label: "Your cart" },
    ],
  },
  {
    title: "Account",
    links: [
      { to: "/login", label: "Sign in" },
      { to: "/orders", label: "My orders" },
    ],
  },
];

const Footer = () => (
  <footer className="mt-24 border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40">
    <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-3 lg:col-span-2">
        <Logo />
        <p className="max-w-sm text-sm text-zinc-500">
          Electronics, fashion and everyday essentials at fair prices. Free
          shipping on orders over ₹1,000.
        </p>
      </div>
      {columns.map((col) => (
        <div key={col.title}>
          <h3 className="text-sm font-semibold">{col.title}</h3>
          <ul className="mt-3 space-y-2">
            {col.links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="border-t border-zinc-200 dark:border-zinc-800">
      <p className="container-page py-6 text-xs text-zinc-500">
        © {new Date().getFullYear()} ShoppingKart. Built with MongoDB, Express,
        React and Node.js.
      </p>
    </div>
  </footer>
);

export default Footer;
