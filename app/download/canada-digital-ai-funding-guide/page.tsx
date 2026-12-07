import type { Metadata } from "next"
import DownloadClient from "./DownloadClient"

export const metadata: Metadata = {
  title: "Canada AI Grants Application Toolkit | FSI Digital",
  description: "Get instant access to our Canadian AI funding guide with Scale AI application templates, NRC-IRAP R&D worksheets, and CSBFP/BDC digital financing checklists (updated post-CDAP closure).",
  alternates: {
    canonical: "https://www.fsidigital.ca/download/canada-digital-ai-funding-guide",
  },
}

export default function Page() {
  return <DownloadClient />
}
