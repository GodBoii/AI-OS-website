import type { AppProps } from "next/app";
import "../styles/paper.css";
import "../styles/reader.css";
import CookiePreferences from "../components/CookiePreferences";

export default function App({ Component, pageProps }: AppProps) {
  return <>
    <Component {...pageProps} />
    <CookiePreferences />
  </>;
}
