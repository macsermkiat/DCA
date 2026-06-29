import { HashRouter, Routes, Route } from "react-router-dom";
import Layout from "../components/Layout";
import Intro from "../pages/Intro";
import Threshold from "../pages/Threshold";
import NetBenefit from "../pages/NetBenefit";
import Playground from "../pages/Playground";
import NotFound from "../pages/NotFound";

// HashRouter by default: host-agnostic static deploy. Deep-link refresh on any
// route (e.g. #/playground) always loads index.html, so it never 404s on a
// static host such as GitHub Pages.
export default function App() {
  return (
    <HashRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Layout>
        <Routes>
          <Route path="/" element={<Intro />} />
          <Route path="/threshold" element={<Threshold />} />
          <Route path="/net-benefit" element={<NetBenefit />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
