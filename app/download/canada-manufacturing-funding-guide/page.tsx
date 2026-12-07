import type { Metadata } from "next"
import DownloadClient from "./DownloadClient"

export const metadata: Metadata = {
  title: "Canada Advanced Manufacturing Funding Toolkit | FSI Digital",
  description: "Get instant access to our Canadian manufacturing funding guide with NGen application templates, IRAP project tools, and CSBFP/BDC modernization checklists (updated post-CDAP closure).",
  alternates: {
    canonical: "https://www.fsidigital.ca/download/canada-manufacturing-funding-guide",
  },
}

export default function Page() {
  return <DownloadClient />
}
