import { useMemo } from "react";
import { LuTrash2 } from "react-icons/lu";
import { useSelector } from "react-redux";
import { Column } from "react-table";
import { resToast } from "../../../Utils/features";
import DataTable from "../../components/admin/DataTable";
import { ErrorCard, PageHeader } from "../../components/admin/ui";
import { Badge } from "../../components/ui/Feedback";
import { usePageTitle } from "../../hooks";
import { formatDate } from "../../lib/utils";
import { useAllUsersQuery, useDeleteUserMutation } from "../../redux/api/userAPI";
import { userReducerInitialState } from "../../types/reducerTypes";

type Row = {
  _id: string;
  name: string;
  email: string;
  photo: string;
  gender: string;
  role: string;
  createdAt: string;
};

const HIDDEN = ["email"];

const Customer = () => {
  usePageTitle("Customers");
  const me = useSelector((s: { userReducer: userReducerInitialState }) => s.userReducer.user);
  const { data, isLoading, isError } = useAllUsersQuery();
  const [deleteUser] = useDeleteUserMutation();
  const rows = useMemo(
    () => (data?.users ?? []).map((u) => ({ ...u, createdAt: u.createdAt ?? "" })) as Row[],
    [data]
  );

  const columns = useMemo<Column<Row>[]>(
    () => [
      {
        Header: "Customer",
        accessor: "name",
        Cell: ({ row }: { row: { original: Row } }) => (
          <div className="flex items-center gap-3">
            {row.original.photo ? (
              <img src={row.original.photo} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full object-cover" />
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-brand-100 font-semibold text-brand-800">
                {row.original.name[0]}
              </span>
            )}
            <div>
              <p className="font-medium">{row.original.name}</p>
              <p className="text-xs text-zinc-500">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      // Hidden (see HIDDEN); kept so the search box matches emails.
      { Header: "Email", accessor: "email" },
      { Header: "Gender", accessor: "gender", Cell: ({ value }: { value: string }) => <span className="capitalize">{value}</span> },
      {
        Header: "Role",
        accessor: "role",
        Cell: ({ value }: { value: string }) => (
          <Badge tone={value === "admin" ? "brand" : "neutral"} className="capitalize">{value}</Badge>
        ),
      },
      { Header: "Joined", accessor: "createdAt", Cell: ({ value }: { value: string }) => formatDate(value) },
      {
        Header: "",
        id: "actions",
        disableSortBy: true,
        accessor: "_id",
        Cell: ({ row }: { row: { original: Row } }) => {
          const u = row.original;
          if (u._id === me?._id) return <span className="text-xs text-zinc-400">You</span>;
          return (
            <button
              onClick={async () => {
                if (!window.confirm(`Delete ${u.name}'s account? This can't be undone.`)) return;
                resToast(await deleteUser(u._id), null, "");
              }}
              className="grid size-8 place-items-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
              aria-label={`Delete ${u.name}`}
            >
              <LuTrash2 className="size-4" />
            </button>
          );
        },
      },
    ],
    [me?._id, deleteUser]
  );

  return (
    <>
      <PageHeader
        title="Customers"
        description={data ? `${rows.length} registered account${rows.length === 1 ? "" : "s"}` : "Everyone who has signed in"}
      />
      {isError ? (
        <ErrorCard />
      ) : (
        <DataTable<Row>
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search by name or email"
          empty="No customers yet."
          initialHidden={HIDDEN}
        />
      )}
    </>
  );
};

export default Customer;
