import { Link } from "react-router-dom";
import { LeafyGreen, Sprout } from "lucide-react";

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      
      <div className="m-3 flex gap-3">
        <Sprout size={18} color="#68ad3a"/>
        <p className="text-s font-semibold uppercase tracking-[0.25em] text-[#bc5f5c]">Glower</p>
      </div>
    </Link>
  );
}