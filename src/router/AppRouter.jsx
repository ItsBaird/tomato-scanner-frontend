import { Routes, Route } from "react-router-dom";
import ImageUploader from "../pages/ImageUploader/ImageUploader";
import History from "../pages/History/History";


const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<ImageUploader />} />
      <Route path="/history" element={<History />} />
    </Routes>
  );
};

export default AppRouter;