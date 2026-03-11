import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const navigate = useNavigate("");

  const token = localStorage.getItem("token");

  const handleProfile = async () => {
    setLoading(true);
    const API = "http://localhost:8000/api/users/profile";
    try {
      const res = await fetch(API, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        return toast.error(data?.message || "Failed to fetch User profile!");
      }

      setProfile(data?.user);
    } catch (error) {
      toast.error(error?.message || "Failed to fetch!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const API = "http://localhost:8000/api/users/update-profile";
    try {

      const res = await fetch(API, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if(!res.ok) {
        toast.error(data?.message || "Profile not updated!")
      }
      toast.success(data?.message || "Profle updated!");
      setProfile(formData);
    } catch (error) {
      toast.error(error?.message || "Failed to update!");
    } finally {
      setIsEditing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-semibold text-gray-700">Loading Profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      {profile ? (
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-6 py-6 bg-linear-to-r from-emerald-50 to-white border-b border-gray-200">
              <div className="w-full flex items-center hustify-between gap-4">
                <div className="w-full flex flex-wrap items-center gap-3">
                  <div className="h-14 w-14 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                    <span className="text-emerald-700 font-bold text-lg">
                      {(profile?.name || "U").slice(0, 1).toUpperCase()}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-gray-900 truncate">
                      {profile.name}
                    </h2>
                    <p className="text-sm text-gray-600 truncate">
                      {profile.email}
                    </p>
                  </div>
                </div>
                <div>
                  <button
                    className="bg-slate-100 px-3 py-2 border border-gray-100 rounded-xl!"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </button>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-6">
              <div className="space-y-4">
                <div className="w-full flex jusitfy-end">
                  <button className="hover:underline cursor-pointer" onClick={() => navigate("/users/forgot-password")}>Forgot Password?</button>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs font-semibold text-gray-500">
                    FULL NAME
                  </p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-900 mt-1">
                      {profile.name}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs font-semibold text-gray-500">EMAIL</p>
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full border rounded-lg! px-3 py-2 mt-1"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-900 mt-1">
                      {profile.email}
                    </p>
                  )}
                </div>

                {
                  isEditing && (
                    <button onClick={handleUpdate} className="w-full rounded-md! px-3 py-2 bg-emerald-200 hover:bg-emerald-300">Update</button>
                  ) 
                }
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-sm p-6 text-center">
          <p className="font-semibold text-gray-800">No Profile Found</p>
        </div>
      )}
    </div>
  );
};

export default Profile;
