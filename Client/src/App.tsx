import { onAuthStateChanged } from "firebase/auth";
import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useDispatch, useSelector, useStore } from "react-redux";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Loader from "./components/Loader";
import ProtectedRoute from "./components/ProtectedRoute";
import StoreLayout from "./components/StoreLayout";
import { auth } from "./Firebase";
import { getMe } from "./redux/api/userAPI";
import { userExists, userNotExists } from "./redux/reducer/userReducer";
import { userReducerInitialState } from "./types/reducerTypes";

// Storefront
const Home = lazy(() => import("./pages/Home"));
const Search = lazy(() => import("./pages/Search"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Cart = lazy(() => import("./pages/Cart"));
const Login = lazy(() => import("./pages/Login"));
const Profile = lazy(() => import("./pages/Profile"));
const ShippingAddress = lazy(() => import("./pages/Shipping"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderList = lazy(() => import("./pages/OrdersList"));
const OrderDetails = lazy(() => import("./pages/OrderDetails"));
const NotFound = lazy(() => import("./pages/not-found"));

// Admin (lazy, so shoppers never download admin code)
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/AdminPages/Dashboard"));
const Customer = lazy(() => import("./pages/AdminPages/Customer"));
const Product = lazy(() => import("./pages/AdminPages/Product"));
const Transaction = lazy(() => import("./pages/AdminPages/Transaction"));
const BarCharts = lazy(() => import("./pages/AdminPages/Charts/BarChart"));
const LineCharts = lazy(() => import("./pages/AdminPages/Charts/LineChart"));
const PieCharts = lazy(() => import("./pages/AdminPages/Charts/PieChart"));
const AddNewProduct = lazy(() => import("./pages/AdminPages/Management/AddNewProducts"));
const ProductManagement = lazy(() => import("./pages/AdminPages/Management/ProductManagement"));
const TransactionManagement = lazy(
  () => import("./pages/AdminPages/Management/TransactionManagement")
);
const Coupon = lazy(() => import("./pages/AdminPages/apps/Coupon"));

const App = () => {
  const { user, loading } = useSelector(
    (state: { userReducer: userReducerInitialState }) => state.userReducer
  );
  const dispatch = useDispatch();
  const store = useStore<{ userReducer: userReducerInitialState }>();

  useEffect(
    () =>
      onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) return dispatch(userNotExists());
        try {
          const account = await getMe();
          if (account) dispatch(userExists(account));
          // null: profile not completed yet; the Login page finishes it. During sign-up this
          // answer can arrive after Login already loaded the new account: keep that one.
          else if (store.getState().userReducer.user?._id !== firebaseUser.uid)
            dispatch(userNotExists());
        } catch {
          dispatch(userNotExists());
        }
      }),
    [dispatch, store]
  );

  if (loading) return <Loader />;

  return (
    <Router>
      <Routes>
        {/* Storefront: header + footer */}
        <Route element={<StoreLayout user={user} />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          {/* Login sends a signed-in user back to the page they came from */}
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute isAuthenticated={!!user} redirect="/login" />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/shipping" element={<ShippingAddress />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<OrderList />} />
            <Route path="/order/:id" element={<OrderDetails />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin: own sidebar layout, no store header */}
        <Route element={<ProtectedRoute isAuthenticated adminOnly admin={user?.role === "admin"} />}>
          <Route
            element={
              <Suspense fallback={<Loader />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/product" element={<Product />} />
            <Route path="/admin/product/new" element={<AddNewProduct />} />
            <Route path="/admin/product/:id" element={<ProductManagement />} />
            <Route path="/admin/customer" element={<Customer />} />
            <Route path="/admin/transaction" element={<Transaction />} />
            <Route path="/admin/transaction/:id" element={<TransactionManagement />} />
            <Route path="/admin/chart/bar" element={<BarCharts />} />
            <Route path="/admin/chart/pie" element={<PieCharts />} />
            <Route path="/admin/chart/line" element={<LineCharts />} />
            <Route path="/admin/app/coupon" element={<Coupon />} />
          </Route>
        </Route>
      </Routes>
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: "!rounded-xl !text-sm !shadow-lg dark:!bg-zinc-800 dark:!text-zinc-100",
        }}
      />
    </Router>
  );
};

export default App;
