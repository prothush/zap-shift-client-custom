import { ShieldXIcon } from "lucide-react";
import { Link } from "react-router";


const Forbidden = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="text-center bg-base-100 shadow-2xl rounded-2xl p-10 max-w-md w-full">
        
        <div className="flex justify-center mb-6">
          <ShieldXIcon size={80} className="text-error" />
        </div>

        <h1 className="text-5xl font-bold text-error mb-4">403</h1>

        <h2 className="text-2xl font-semibold mb-3">
          Access Forbidden
        </h2>

        <p className="text-gray-500 mb-6">
          You don't have permission to access this page. 
          Please contact the administrator if you believe this is a mistake.
        </p>

        <div className="flex justify-center gap-4">
          <Link to="/">
            <button className="btn btn-primary text-black">
              Go Home
            </button>
          </Link>

          <button
            onClick={() => window.history.back()}
            className="btn btn-outline"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default Forbidden;