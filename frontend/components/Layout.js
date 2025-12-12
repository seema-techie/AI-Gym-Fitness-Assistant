import Sidebar from "./Sidebar";
import Head from "next/head";
import { useRouter } from "next/router";

export default function Layout({children}){
  const router = useRouter();
  const active = router.pathname;

  return (
    <>
      <Head>
        <title>AI Gym — Dashboard</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
      </Head>

      <div className="app-shell">
        <Sidebar active={active} />
        <main className="main">
          {children}
        </main>
      </div>
    </>
  );
}
