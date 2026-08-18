import { Button } from "@/components/ui/button";
import UserButton from "@/features/auth/components/user-button";
import db from  "@/src/db"

export default async function Home() {
  const user = db.user
  return (
    <div>
      <Button>Get Started</Button>
      <UserButton/>
    </div>
  );
}
