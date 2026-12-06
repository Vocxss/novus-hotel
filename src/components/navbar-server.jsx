import { Navbar } from "@/components/navbar";
import { getServerSession } from "@/lib/server-data";

export async function NavbarServer() {
  const user = await getServerSession();
  return <Navbar initialUser={user} />;
}
