import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout"
import Home from "./pages/Home";
import Works from "./pages/Works";
import WorkDetail from "./pages/WorkDetail";
import Code from "./pages/Code";
import CodeDetail from "./pages/CodeDetail";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

export default function App() {
    // The server's 404s know these pages from functions/lib/pages.ts: keep the two in step
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/works" element={<Works />} />
                <Route path="/works/:slug" element={<WorkDetail />} />
                <Route path="/code" element={<Code />} />
                <Route path="/code/:slug" element={<CodeDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    )
}
