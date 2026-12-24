"use client";

import { Slide, ToastContainer } from "react-toastify";

const AppToaster = () => {
  return (
    <ToastContainer
      position="bottom-right"
      transition={Slide}
      autoClose={3800}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss={false}
      draggable
      pauseOnHover
      theme="light"
      limit={4}
    />
  );
};

export default AppToaster;
