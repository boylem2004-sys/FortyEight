import { MapPinOff } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty
      icon={MapPinOff}
      className="mx-auto max-w-content py-16"
      title={<h1 className="text-3xl leading-none font-extrabold">Page not found</h1>}
      description="That page doesn't exist."
    >
      <Button asChild>
        <Link href="/">Back home</Link>
      </Button>
    </Empty>
  );
}
