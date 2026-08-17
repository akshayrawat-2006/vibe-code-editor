import { Button } from "@/components/ui/button";
import db from  "@/src/db"

export default async function Home() {
  const user = db.user
  return (
    <div>
      <Button>Get Started</Button>
    </div>
  );
}
