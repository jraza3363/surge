"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";

interface ICompanyNews {
  _id?: string;
  headline: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdBy?: string;
  createdAt?: string;
}

export default function CompanyNewsAdminPage() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ICompanyNews>({
    headline: "",
    description: "",
    imageUrl: "",
    linkUrl: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    isActive: true,
  });

  // Fetch all news
  const { data: newsData, isLoading } = useQuery({
    queryKey: ["companyNews"],
    queryFn: async () => {
      const res = await axios.get("/api/admin/company-news");
      return res.data.data;
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: ICompanyNews) => {
      const res = await axios.post("/api/admin/company-news", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyNews"] });
      toast.success("Company news created successfully");
      resetForm();
    },
    onError: () => {
      toast.error("Failed to create company news");
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: ICompanyNews & { id: string }) => {
      const res = await axios.put("/api/admin/company-news", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyNews"] });
      toast.success("Company news updated successfully");
      resetForm();
    },
    onError: () => {
      toast.error("Failed to update company news");
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await axios.delete(`/api/admin/company-news?id=${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyNews"] });
      toast.success("Company news deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete company news");
    },
  });

  const resetForm = () => {
    setFormData({
      headline: "",
      description: "",
      imageUrl: "",
      linkUrl: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      isActive: true,
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleEdit = (news: ICompanyNews) => {
    setFormData({
      headline: news.headline,
      description: news.description,
      imageUrl: news.imageUrl || "",
      linkUrl: news.linkUrl || "",
      startDate: new Date(news.startDate).toISOString().split("T")[0],
      endDate: new Date(news.endDate).toISOString().split("T")[0],
      isActive: news.isActive,
    });
    setIsEditing(true);
    setEditingId(news._id || null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && editingId) {
      updateMutation.mutate({ ...formData, id: editingId });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this news item?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="min-h-screen bg-primaryBlack text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-medium mb-8">MANAGE COMPANY NEWS</h1>

        {/* Form */}
        <div className="bg-[#0A0A0A] rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-medium mb-4">
            {isEditing ? "EDIT NEWS" : "ADD NEW NEWS"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-neutral-400 mb-2">
                Headline *
              </label>
              <input
                type="text"
                value={formData.headline}
                onChange={(e) =>
                  setFormData({ ...formData, headline: e.target.value })
                }
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-neutral-400 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor h-24"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Link URL
                </label>
                <input
                  type="url"
                  value={formData.linkUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, linkUrl: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  End Date *
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primaryColor"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="w-4 h-4"
              />
              <label htmlFor="isActive" className="text-sm text-neutral-400">
                Active
              </label>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-gradient-to-t from-[#E3FF00] via-[#EBF44B] to-[#FFFFFF] text-theme-black px-6 py-2 rounded-full font-semibold"
                disabled={
                  createMutation.isPending || updateMutation.isPending
                }
              >
                {isEditing ? "Update" : "Create"} News
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-neutral-800 text-white px-6 py-2 rounded-full font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="bg-[#0A0A0A] rounded-2xl p-6">
          <h2 className="text-xl font-medium mb-4">ALL NEWS ITEMS</h2>
          {isLoading ? (
            <p className="text-neutral-400">Loading...</p>
          ) : (
            <div className="space-y-4">
              {newsData?.map((news: ICompanyNews) => (
                <div
                  key={news._id}
                  className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-medium">{news.headline}</h3>
                    <div className="flex gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          news.isActive
                            ? "bg-green-900 text-green-300"
                            : "bg-red-900 text-red-300"
                        }`}
                      >
                        {news.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                  <p className="text-neutral-400 mb-3">{news.description}</p>
                  <div className="text-sm text-neutral-500 mb-3">
                    <p>
                      Start: {new Date(news.startDate).toLocaleDateString()} |
                      End: {new Date(news.endDate).toLocaleDateString()}
                    </p>
                    {news.linkUrl && (
                      <p>
                        Link:{" "}
                        <a
                          href={news.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primaryColor hover:underline"
                        >
                          {news.linkUrl}
                        </a>
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(news)}
                      className="bg-blue-900 text-blue-300 px-4 py-1 rounded-full text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(news._id!)}
                      className="bg-red-900 text-red-300 px-4 py-1 rounded-full text-sm"
                      disabled={deleteMutation.isPending}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {newsData?.length === 0 && (
                <p className="text-neutral-400 text-center py-8">
                  No news items yet. Create your first one above!
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
