import type { Metadata } from "next";
import AreaGuidePage from "@/components/templates/AreaGuidePage";
import { areaMetadata, areaPage } from "@/data/area-pages";

const PATH = "/area/katsushika";

export const metadata: Metadata = areaMetadata(areaPage(PATH)!);

export default function KatsushikaPage() {
  return <AreaGuidePage path={PATH} />;
}
