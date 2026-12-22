import { Route, Routes } from "react-router-dom";
import { CallsPage } from "./CallsPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<CallsPage />} />
      <Route path="/calls/:id" element={<CallsPage />} />
    </Routes>
  );
}
