import React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";

const UserButton = React.forwardRef(({ className, ...props }, ref) => {
  const navigate = useNavigate();

  const handleClick = () => {
    const token = localStorage.getItem("authToken");
    if (token) {
      navigate("/profile");
    } else {
      navigate("/login");
    }
  };

  return (
    <button
      ref={ref}
      onClick={handleClick}
      className={cn(
        "flex h-10 w-10 items-center bg-blue-400 justify-center rounded-full hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-gray-200",
        className
      )}
      {...props}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </button>
  );
});

UserButton.displayName = "UserButton";

export { UserButton };

