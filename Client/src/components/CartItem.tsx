import { LuMinus, LuPlus, LuTrash2 } from "react-icons/lu";
import { Link } from "react-router-dom";
import { formatPrice } from "../lib/utils";
import ProductImage from "./ui/ProductImage";
import { cartItem } from "../types/types";

type CartItemProps = {
  cartItem: cartItem;
  onIncrement: (item: cartItem) => void;
  onDecrement: (item: cartItem) => void;
  onRemove: (productId: string) => void;
};

const stepBtn =
  "grid size-8 place-items-center text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800";

const CartItem = ({ cartItem, onIncrement, onDecrement, onRemove }: CartItemProps) => {
  const { photo, name, quantity, productId, price, stock } = cartItem;

  return (
    <li className="flex gap-4 py-6">
      <Link
        to={`/product/${productId}`}
        className="size-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100 sm:size-28 dark:bg-zinc-800"
      >
        <ProductImage photo={photo} alt={name} className="p-2 mix-blend-multiply dark:mix-blend-normal" />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
        <div className="space-y-1">
          <Link
            to={`/product/${productId}`}
            className="line-clamp-2 font-medium hover:text-brand-700 dark:hover:text-brand-400"
          >
            {name}
          </Link>
          <p className="text-sm text-zinc-500">{formatPrice(price)} each</p>
        </div>

        <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
          <p className="font-semibold">{formatPrice(price * quantity)}</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-700">
              <button
                className={stepBtn}
                onClick={() => onDecrement(cartItem)}
                disabled={quantity <= 1}
                aria-label={`Decrease quantity of ${name}`}
              >
                <LuMinus className="size-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium" aria-live="polite">
                {quantity}
              </span>
              <button
                className={stepBtn}
                onClick={() => onIncrement(cartItem)}
                disabled={quantity >= stock}
                aria-label={`Increase quantity of ${name}`}
              >
                <LuPlus className="size-3.5" />
              </button>
            </div>
            <button
              onClick={() => onRemove(productId)}
              className="grid size-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
              aria-label={`Remove ${name} from cart`}
            >
              <LuTrash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
};

export default CartItem;
