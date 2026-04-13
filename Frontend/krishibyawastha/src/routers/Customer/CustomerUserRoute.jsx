import React from 'react'
import { Navigate, Outlet } from "react-router-dom"
import { AuthContext } from "../../auth/AuthProvider";
import { useContext } from "react"

export default function CustomerUserRoute() {

    const { user, loading } = useContext(AuthContext)

    if (loading) return <>Loading</>

    if (!user) return <Navigate to="/" />

    if (user.role !== "customer") return <Navigate to="/" />

    return <Outlet />
}