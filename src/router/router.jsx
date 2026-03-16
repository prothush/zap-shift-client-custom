import { createBrowserRouter } from "react-router";
import Home from "../pages/Home/Home/Home";
import RootLayout from "../layouts/RootLayout";
import AuthLayout from "../layouts/AuthLayout";
import Login from "../pages/Authentication/Login/Login";
import Register from "../pages/Authentication/Register/Register";
import CoverageMap from "../pages/CoverageMap/CoverageMap";
import SendParcel from "../pages/SendParcel/SendParcel";

import PrivateRoute from "../routes/PrivateRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import MyParcel from "../pages/Dashboard/MyParcel/MyParcel";
import Payments from "../pages/Dashboard/Payments/Payments";
import PaymentHistory from "../pages/Dashboard/PaymentHistory/PaymentHistory";
import BeARider from "../pages/Dashboard/BeARider/BeARider";
import PendingRiders from "../pages/Dashboard/PendingRiders/PendingRiders";
import ActiveRiders from "../pages/Dashboard/ActiveRiders/ActiveRiders";
import MakeAdmin from "../pages/Dashboard/MakeAdmin/MakeAdmin";
import Forbidden from "../pages/Forbidden/Forbidden";
import AdminRoute from "../routes/AdminRoute";
import AssignRiders from "../pages/Dashboard/AssignRiders/AssignRiders";
import RiderRoute from "../routes/RiderRoute";
import PendingDelivery from "../pages/Dashboard/PendingDelivery/PendingDelivery";
import CompletedDeliveries from "../pages/Dashboard/CompletedDeliveries/CompletedDeliveries";
import MyEarning from "../pages/Dashboard/MyEarning/MyEarning";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: Home
      },
      {
        path: "coverage",
        Component: CoverageMap,
        loader: () => fetch("serviceCenter.json")
      },
      {
        path: "sendParcel",
        element: <PrivateRoute><SendParcel></SendParcel></PrivateRoute>,
        loader: () => fetch("serviceCenter.json")
      },
      {
        path: "beARider",
        element: <PrivateRoute><BeARider></BeARider></PrivateRoute>,
        loader: () => fetch("serviceCenter.json")
      },
      {
        path: "forbidden",
        Component: Forbidden
      }
    ]
  },
  {
    path: "/",
    Component: AuthLayout,
    children: [
      {
        path: "login",
        Component: Login
      },
      {
        path: "register",
        Component: Register
      }
    ]
  },
  {
    path: "/dashboard",
    element: <PrivateRoute><DashboardLayout></DashboardLayout></PrivateRoute>,
    children: [
      {
        path: "myParcel",
        Component: MyParcel
      },
      {
        path: "payment/:parcelId",
        Component: Payments
      },
      {
        path: "paymentHistory",
        Component: PaymentHistory
      },
      {
        path: "pendingDelivery",
        element: <RiderRoute><PendingDelivery></PendingDelivery></RiderRoute>
      },
      {
        path: "completedDelivery",
        element: <RiderRoute> <CompletedDeliveries></CompletedDeliveries> </RiderRoute>
      },
      {
        path: "myEarning",
        element: <RiderRoute> <MyEarning></MyEarning> </RiderRoute>
      },
      {
        path: "pendingRiders",
        element: <AdminRoute><PendingRiders></PendingRiders></AdminRoute>
      },
      {
        path: "activeRiders",
        element: <AdminRoute><ActiveRiders></ActiveRiders></AdminRoute>
      },
      {
        path: "assignRiders",
        element: <AdminRoute><AssignRiders></AssignRiders></AdminRoute>
      },
      {
        path: "makeAdmin",
        element: <AdminRoute><MakeAdmin></MakeAdmin></AdminRoute>
      }
    ]
  }
]);

