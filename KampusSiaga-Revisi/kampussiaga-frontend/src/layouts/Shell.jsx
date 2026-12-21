import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import Sidebar from '../components/Sidebar'
import Toast from '../components/Toast'

export default function Shell({ nav = true }) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar />
      <div className="flex min-w-0 flex-1 justify-center">
        <div className="flex min-h-dvh w-full max-w-md flex-col bg-page md:max-w-xl lg:max-w-2xl lg:border-x lg:border-mist2/60">
          <main className="flex-1"><Outlet /></main>
          {nav && <BottomNav />}
        </div>
      </div>
      <Toast />
    </div>
  )
}
