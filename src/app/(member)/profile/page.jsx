// app/(member)/profile/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/config/api";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Camera,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Home,
  Building,
  GraduationCap,
  Heart,
  Award,
  Clock,
  X,
  Pencil,
  Copy,
  Check,
  Plus,
} from "lucide-react";
import useImageUpload from "@/app/hooks/useImageUpload";
import DigitalIdCardSection from "@/components/DigitalIdCardSection";
import SafeImage from "@/components/SafeImage";

const SECTION_LINKS = [
  { id: "basic-info", label: "Basic Information", icon: User },
  { id: "address-info", label: "Address", icon: Home },
  { id: "education-info", label: "Education", icon: GraduationCap },
  { id: "occupation-info", label: "Occupation", icon: Briefcase },
  { id: "interests-info", label: "Interests", icon: Heart },
];

function getInitials(name) {
  if (!name || typeof name !== "string") return "RC";
  const cleaned = name
    .replace(/^(Md\.?|Dr\.?|Engr\.?|Prof\.?)\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return "RC";
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return (cleaned[0][0] + cleaned[cleaned.length - 1][0]).toUpperCase();
}

function getGreetingName(name) {
  if (!name || typeof name !== "string") return "Member";
  const cleaned = name
    .replace(/^(Md\.?|Dr\.?|Engr\.?|Prof\.?)\s+/i, "")
    .trim();
  return cleaned.split(/\s+/)[0] || name.split(/\s+/)[0] || "Member";
}

const ProfilePage = () => {
  const { user, setUser, loading: authLoading } = useAuth();
  const {
    imageHandler,
    loading: uploadingImage,
    uploadImages,
    setImages: setUploadImages,
  } = useImageUpload();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState(user?.profileImage || null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);

  const mapUserToFormData = (userData) => ({
    name: userData?.name || "",
    email: userData?.email || "",
    phone: userData?.phone || "",
    bio: userData?.bio || "",
    interests: userData?.interests || [],
    profileImage: userData?.profileImage || "",

    permanentAddress: {
      villageOrArea:
        userData?.permanentAddress?.villageOrArea ||
        userData?.permanentAddress?.street ||
        "",
      street:
        userData?.permanentAddress?.street ||
        userData?.permanentAddress?.villageOrArea ||
        "",
      upazila: userData?.permanentAddress?.upazila || "",
      district:
        userData?.permanentAddress?.district ||
        userData?.permanentAddress?.city ||
        "",
      city:
        userData?.permanentAddress?.city ||
        userData?.permanentAddress?.district ||
        "",
      division:
        userData?.permanentAddress?.division ||
        userData?.permanentAddress?.state ||
        "",
      state:
        userData?.permanentAddress?.state ||
        userData?.permanentAddress?.division ||
        "",
      postalCode: userData?.permanentAddress?.postalCode || "",
      country: userData?.permanentAddress?.country || "Bangladesh",
    },
    presentAddress: {
      villageOrArea:
        userData?.presentAddress?.villageOrArea ||
        userData?.presentAddress?.street ||
        "",
      street:
        userData?.presentAddress?.street ||
        userData?.presentAddress?.villageOrArea ||
        "",
      upazila: userData?.presentAddress?.upazila || "",
      district:
        userData?.presentAddress?.district ||
        userData?.presentAddress?.city ||
        "",
      city:
        userData?.presentAddress?.city ||
        userData?.presentAddress?.district ||
        "",
      division:
        userData?.presentAddress?.division ||
        userData?.presentAddress?.state ||
        "",
      state:
        userData?.presentAddress?.state ||
        userData?.presentAddress?.division ||
        "",
      postalCode: userData?.presentAddress?.postalCode || "",
      country: userData?.presentAddress?.country || "Bangladesh",
      sameAsPermanent: userData?.presentAddress?.sameAsPermanent || false,
    },

    educationalQualification:
      userData?.educationalQualification?.length > 0
        ? userData.educationalQualification
        : [
            {
              degree: "",
              institution: "",
              yearOfPassing: "",
              grade: "",
              currentlyStudying: false,
            },
          ],

    occupation: userData?.occupation || "",
    occupationDetails: {
      companyName: userData?.occupationDetails?.companyName || "",
      position: userData?.occupationDetails?.position || "",
      yearsOfExperience: userData?.occupationDetails?.yearsOfExperience || "",
      industry: userData?.occupationDetails?.industry || "",
    },
  });

  const [formData, setFormData] = useState(mapUserToFormData(user));

  useEffect(() => {
    if (user) {
      setFormData(mapUserToFormData(user));
      setImagePreview(user?.profileImage || null);
    }
  }, [user]);

  useEffect(() => {
    if (uploadImages && uploadImages.length > 0) {
      const latestImage = uploadImages[uploadImages.length - 1];
      if (latestImage && latestImage.url) {
        setImagePreview(latestImage.url);
        setUploadedImageUrl(latestImage.url);
      }
    }
  }, [uploadImages]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  if (!authLoading && !user) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddressChange = (type, field, value) => {
    setFormData((prev) => {
      const updatedAddr = {
        ...prev[type],
        [field]: value,
      };

      if (field === "street" || field === "villageOrArea") {
        updatedAddr.street = value;
        updatedAddr.villageOrArea = value;
      }
      if (field === "city" || field === "district") {
        updatedAddr.city = value;
        updatedAddr.district = value;
      }
      if (field === "state" || field === "division") {
        updatedAddr.state = value;
        updatedAddr.division = value;
      }

      const next = {
        ...prev,
        [type]: updatedAddr,
      };

      if (type === "permanentAddress" && prev.presentAddress.sameAsPermanent) {
        next.presentAddress = {
          ...updatedAddr,
          sameAsPermanent: true,
        };
      }

      return next;
    });
  };

  const handleSameAsPermanent = () => {
    const isChecked = !formData.presentAddress.sameAsPermanent;
    if (isChecked) {
      setFormData((prev) => ({
        ...prev,
        presentAddress: {
          ...prev.permanentAddress,
          sameAsPermanent: true,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        presentAddress: {
          villageOrArea: "",
          street: "",
          upazila: "",
          district: "",
          city: "",
          division: "",
          state: "",
          postalCode: "",
          country: "Bangladesh",
          sameAsPermanent: false,
        },
      }));
    }
  };

  const handleEducationChange = (index, field, value) => {
    const updatedEducation = formData.educationalQualification.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setFormData((prev) => ({
      ...prev,
      educationalQualification: updatedEducation,
    }));
  };

  const addEducation = () => {
    setFormData((prev) => ({
      ...prev,
      educationalQualification: [
        ...prev.educationalQualification,
        {
          degree: "",
          institution: "",
          yearOfPassing: "",
          grade: "",
          currentlyStudying: false,
        },
      ],
    }));
  };

  const removeEducation = (index) => {
    if (formData.educationalQualification.length > 1) {
      const updatedEducation = formData.educationalQualification.filter(
        (_, i) => i !== index
      );
      const cleanedEducation = updatedEducation.map((edu) => {
        const { _id, id, ...rest } = edu;
        return rest;
      });
      setFormData((prev) => ({
        ...prev,
        educationalQualification: cleanedEducation,
      }));
    }
  };

  const handleOccupationDetailsChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      occupationDetails: {
        ...prev.occupationDetails,
        [field]: value,
      },
    }));
  };

  const handleInterestsChange = (e) => {
    const interestsArray = e.target.value
      .split(",")
      .map((i) => i.trim())
      .filter((i) => i);
    setFormData((prev) => ({ ...prev, interests: interestsArray }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaveSuccess(false);

    try {
      let imageUrl = user?.profileImage;
      if (uploadedImageUrl) {
        imageUrl = uploadedImageUrl;
      }

      const cleanedEducation = formData.educationalQualification.map((edu) => {
        const { _id, id, ...rest } = edu;
        return rest;
      });

      const profilePayload = {
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        interests: formData.interests,
        profileImage: imageUrl,
        permanentAddress: formData.permanentAddress,
        presentAddress: formData.presentAddress,
        educationalQualification: cleanedEducation.filter(
          (edu) => edu.degree && edu.institution
        ),
        occupation: formData.occupation,
        occupationDetails: {
          companyName: formData.occupationDetails.companyName || "",
          position: formData.occupationDetails.position || "",
          yearsOfExperience:
            formData.occupationDetails.yearsOfExperience || null,
          industry: formData.occupationDetails.industry || "",
        },
      };

      const response = await api.put(`/auth/${user._id}`, profilePayload);

      if (setUser && response.data.user) {
        setUser((prev) => ({
          ...prev,
          ...response.data.user,
        }));
      }

      setSaveSuccess(true);
      toast.success("Profile updated successfully");
      setIsEditing(false);
      setUploadedImageUrl(null);
      setUploadImages([]);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setImagePreview(user?.profileImage || null);
    setUploadedImageUrl(null);
    setUploadImages([]);
    setFormData(mapUserToFormData(user));
  };

  const copyMemberId = () => {
    if (user?.memberId) {
      navigator.clipboard?.writeText(user.memberId);
      setCopiedId(true);
      toast.success("Member ID copied to clipboard");
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const getStatusBannerStyle = () => {
    switch (user?.status) {
      case "review":
        return "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200";
      case "pending":
        return "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200";
      case "rejected":
        return "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/80 text-rose-800 dark:text-rose-200";
      default:
        return "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300";
    }
  };

  const getStatusText = () => {
    switch (user?.status) {
      case "approved":
        return "Approved Member";
      case "review":
        return "Under Review";
      case "pending":
        return "Pending Verification";
      case "rejected":
        return "Rejected";
      case "suspended":
        return "Suspended";
      default:
        return user?.status || "Active";
    }
  };

  const fieldClasses = (disabled) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border transition-colors ${
      disabled
        ? "bg-slate-50 dark:bg-slate-950/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-default"
        : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
    }`;

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "2025";

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-700 dark:text-emerald-400 mx-auto mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading member profile…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Unified Architectural Dark-to-Light Member Masthead */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1800&auto=format&fit=crop"
            alt="Raipurian Club member fellowship"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/92 via-slate-950/70 to-slate-950/38 sm:via-slate-950/58 sm:to-slate-950/20" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10 sm:pt-32 sm:pb-12">
          {/* Identity Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
              {/* Portrait + Edit Upload */}
              <div className="relative shrink-0 self-start">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-800 border-2 border-white/20">
                  {imagePreview ? (
                    <SafeImage
                      src={imagePreview}
                      alt={formData.name || "Member portrait"}
                      variant="member"
                      fallbackTitle={formData.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900 text-emerald-300 font-semibold text-2xl">
                      {getInitials(formData.name)}
                    </div>
                  )}
                </div>

                {isEditing && (
                  <>
                    <input
                      type="file"
                      id="profile-image-upload"
                      accept="image/*"
                      onChange={imageHandler}
                      className="hidden"
                    />
                    <label
                      htmlFor="profile-image-upload"
                      title="Upload new portrait"
                      className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white border-2 border-slate-950 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </label>
                  </>
                )}
              </div>

              {/* Member Identity Text */}
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-1.5">
                  Member Portal · Welcome back, {getGreetingName(formData.name)}
                </p>
                <h1 className="text-2xl sm:text-4xl font-semibold text-white tracking-[-0.025em] leading-tight truncate">
                  {formData.name || "Raipurian Club Member"}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-slate-200/90">
                  {formData.email && (
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="truncate">{formData.email}</span>
                    </span>
                  )}
                  {formData.phone && (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>{formData.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {user?.memberId && (
                <button
                  type="button"
                  onClick={copyMemberId}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white text-xs font-mono transition-colors cursor-pointer"
                >
                  {copiedId ? (
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                  )}
                  <span>{user.memberId}</span>
                </button>
              )}

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || uploadingImage}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading || uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Unified Architectural Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-0 sm:divide-x divide-white/20 mt-8 pt-6 border-t border-white/20">
            <div className="sm:pr-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-slate-300/85">
                Membership Tier
              </p>
              <p className="text-base sm:text-lg font-semibold text-white mt-0.5">
                {user?.membership?.name || "Life Member"}
              </p>
              {user?.membership?.amount ? (
                <p className="text-xs text-emerald-300 tabular-nums mt-0.5">
                  ৳{Number(user.membership.amount).toLocaleString()}
                </p>
              ) : null}
            </div>

            <div className="sm:px-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-slate-300/85">
                Account Standing
              </p>
              <p className="text-base sm:text-lg font-semibold text-white mt-0.5">
                {getStatusText()}
              </p>
            </div>

            <div className="sm:px-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-slate-300/85">
                Member Since
              </p>
              <p className="text-base sm:text-lg font-semibold text-white mt-0.5 tabular-nums">
                {memberSince}
              </p>
            </div>

            <div className="sm:pl-6">
              <p className="text-[11px] uppercase tracking-[0.1em] text-slate-300/85">
                Registered Interests
              </p>
              <p className="text-base sm:text-lg font-semibold text-white mt-0.5 tabular-nums">
                {formData.interests?.length || 0} Topics
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Portal Body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Save Success Banner */}
        {saveSuccess && (
          <div className="mb-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
              Your profile details have been updated.
            </p>
          </div>
        )}

        {/* Non-Approved Status Notice */}
        {user?.status && user.status !== "approved" && (
          <div
            className={`mb-6 border rounded-xl p-4 flex items-start gap-3 ${getStatusBannerStyle()}`}
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Status: {getStatusText()}</p>
              {user.status === "review" && (
                <p className="text-xs opacity-90 mt-0.5">
                  Your membership application is being reviewed by the committee.
                </p>
              )}
              {user.status === "pending" && (
                <p className="text-xs opacity-90 mt-0.5">
                  Please complete your profile and membership dues to activate full privileges.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Digital ID Card & Bulletins */}
        <div className="mb-10">
          <DigitalIdCardSection
            memberData={{
              ...user,
              name: formData.name || user?.name,
              phone: formData.phone || user?.phone,
              profileImage: imagePreview || user?.profileImage,
              village:
                formData.permanentAddress?.villageOrArea ||
                user?.permanentAddress?.villageOrArea,
              district:
                formData.permanentAddress?.district ||
                user?.permanentAddress?.district,
              profession:
                formData.occupationDetails?.position ||
                formData.occupation ||
                user?.occupation,
              membership:
                user?.membership?.name || user?.membership || "Life Member",
            }}
          />
        </div>

        {/* Two-Column Settings Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Section Rail */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-4">
            <nav
              aria-label="Profile sections"
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar"
            >
              {SECTION_LINKS.map((sec) => {
                const Icon = sec.icon;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="inline-flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{sec.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Quick Mode Card */}
            <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5">
                Profile Mode
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                {isEditing ? "Editing Enabled" : "Read-Only View"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                {isEditing
                  ? "Make updates across any section below and save when finished."
                  : "Enable editing to update your portrait, address, education, or occupation."}
              </p>
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Edit Profile
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading || uploadingImage}
                    className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Saving…" : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="w-full py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Discard Changes
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Right Profile Form Canvas */}
          <form onSubmit={handleSubmit} className="lg:col-span-9 space-y-6">
            {/* 01 — Basic Information */}
            <section
              id="basic-info"
              className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
                <User className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                  Basic Information
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={fieldClasses(!isEditing)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className={fieldClasses(true)}
                  />
                  {!user?.isEmailVerified && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      Email not verified
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={fieldClasses(!isEditing)}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Member Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    rows={3}
                    className={`${fieldClasses(!isEditing)} resize-none`}
                    placeholder="Share a short introduction about your background and connection to Raipur…"
                    maxLength={500}
                  />
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 tabular-nums text-right">
                    {formData.bio?.length || 0} / 500
                  </p>
                </div>
              </div>
            </section>

            {/* 02 — Address Information */}
            <section
              id="address-info"
              className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
                <Home className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                  Address Information
                </h2>
              </div>

              {/* Permanent Address */}
              <div className="mb-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  Permanent Address
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Village / Street Address
                    </label>
                    <input
                      type="text"
                      value={formData.permanentAddress.street}
                      onChange={(e) =>
                        handleAddressChange(
                          "permanentAddress",
                          "street",
                          e.target.value
                        )
                      }
                      disabled={!isEditing}
                      className={fieldClasses(!isEditing)}
                      placeholder="Village, Road or Street"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      District / City
                    </label>
                    <input
                      type="text"
                      value={formData.permanentAddress.city}
                      onChange={(e) =>
                        handleAddressChange(
                          "permanentAddress",
                          "city",
                          e.target.value
                        )
                      }
                      disabled={!isEditing}
                      className={fieldClasses(!isEditing)}
                      placeholder="Lakshmipur"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Division / State
                    </label>
                    <input
                      type="text"
                      value={formData.permanentAddress.state}
                      onChange={(e) =>
                        handleAddressChange(
                          "permanentAddress",
                          "state",
                          e.target.value
                        )
                      }
                      disabled={!isEditing}
                      className={fieldClasses(!isEditing)}
                      placeholder="Chattogram"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={formData.permanentAddress.postalCode}
                      onChange={(e) =>
                        handleAddressChange(
                          "permanentAddress",
                          "postalCode",
                          e.target.value
                        )
                      }
                      disabled={!isEditing}
                      className={fieldClasses(!isEditing)}
                      placeholder="3710"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value={formData.permanentAddress.country}
                      onChange={(e) =>
                        handleAddressChange(
                          "permanentAddress",
                          "country",
                          e.target.value
                        )
                      }
                      disabled={!isEditing}
                      className={fieldClasses(!isEditing)}
                      placeholder="Bangladesh"
                    />
                  </div>
                </div>
              </div>

              {/* Present Address */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    Present Address
                  </h3>

                  {isEditing && (
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={formData.presentAddress.sameAsPermanent}
                        onChange={handleSameAsPermanent}
                        className="w-4 h-4 accent-emerald-700 rounded"
                      />
                      <span>Same as permanent address</span>
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={formData.presentAddress.street}
                      onChange={(e) =>
                        handleAddressChange(
                          "presentAddress",
                          "street",
                          e.target.value
                        )
                      }
                      disabled={
                        !isEditing || formData.presentAddress.sameAsPermanent
                      }
                      className={fieldClasses(
                        !isEditing || formData.presentAddress.sameAsPermanent
                      )}
                      placeholder="House, Road or Area"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      District / City
                    </label>
                    <input
                      type="text"
                      value={formData.presentAddress.city}
                      onChange={(e) =>
                        handleAddressChange(
                          "presentAddress",
                          "city",
                          e.target.value
                        )
                      }
                      disabled={
                        !isEditing || formData.presentAddress.sameAsPermanent
                      }
                      className={fieldClasses(
                        !isEditing || formData.presentAddress.sameAsPermanent
                      )}
                      placeholder="Dhaka"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Division / State
                    </label>
                    <input
                      type="text"
                      value={formData.presentAddress.state}
                      onChange={(e) =>
                        handleAddressChange(
                          "presentAddress",
                          "state",
                          e.target.value
                        )
                      }
                      disabled={
                        !isEditing || formData.presentAddress.sameAsPermanent
                      }
                      className={fieldClasses(
                        !isEditing || formData.presentAddress.sameAsPermanent
                      )}
                      placeholder="Dhaka"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={formData.presentAddress.postalCode}
                      onChange={(e) =>
                        handleAddressChange(
                          "presentAddress",
                          "postalCode",
                          e.target.value
                        )
                      }
                      disabled={
                        !isEditing || formData.presentAddress.sameAsPermanent
                      }
                      className={fieldClasses(
                        !isEditing || formData.presentAddress.sameAsPermanent
                      )}
                      placeholder="1205"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value={formData.presentAddress.country}
                      onChange={(e) =>
                        handleAddressChange(
                          "presentAddress",
                          "country",
                          e.target.value
                        )
                      }
                      disabled={
                        !isEditing || formData.presentAddress.sameAsPermanent
                      }
                      className={fieldClasses(
                        !isEditing || formData.presentAddress.sameAsPermanent
                      )}
                      placeholder="Bangladesh"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 03 — Educational Qualification */}
            <section
              id="education-info"
              className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                    Educational Qualification
                  </h2>
                </div>
                {isEditing && (
                  <button
                    type="button"
                    onClick={addEducation}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Degree
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {formData.educationalQualification.map((edu, index) => (
                  <div
                    key={index}
                    className="p-4 sm:p-5 rounded-xl bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 relative"
                  >
                    {isEditing &&
                      formData.educationalQualification.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeEducation(index)}
                          aria-label="Remove education entry"
                          className="absolute top-3 right-3 w-7 h-7 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Degree
                        </label>
                        <input
                          type="text"
                          value={edu.degree || ""}
                          onChange={(e) =>
                            handleEducationChange(
                              index,
                              "degree",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                          placeholder="e.g., B.Sc. in Civil Engineering"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Institution
                        </label>
                        <input
                          type="text"
                          value={edu.institution || ""}
                          onChange={(e) =>
                            handleEducationChange(
                              index,
                              "institution",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                          placeholder="University or College"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Year of Passing
                        </label>
                        <input
                          type="number"
                          value={edu.yearOfPassing || ""}
                          onChange={(e) =>
                            handleEducationChange(
                              index,
                              "yearOfPassing",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                          placeholder="e.g., 2020"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Grade / CGPA
                        </label>
                        <input
                          type="text"
                          value={edu.grade || ""}
                          onChange={(e) =>
                            handleEducationChange(
                              index,
                              "grade",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                          placeholder="e.g., 3.75 or First Class"
                        />
                      </div>
                    </div>

                    {isEditing && (
                      <label className="inline-flex items-center gap-2 mt-3.5 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={edu.currentlyStudying || false}
                          onChange={(e) =>
                            handleEducationChange(
                              index,
                              "currentlyStudying",
                              e.target.checked
                            )
                          }
                          className="w-4 h-4 accent-emerald-700 rounded"
                        />
                        <span>Currently Studying</span>
                      </label>
                    )}

                    {!isEditing && edu.currentlyStudying && (
                      <div className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Currently pursuing</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 04 — Occupation Information */}
            <section
              id="occupation-info"
              className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
                <Briefcase className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                  Occupation Information
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Occupation Type <span className="text-rose-500">*</span>
                  </label>
                  {isEditing ? (
                    <select
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleInputChange}
                      className={fieldClasses(false)}
                      required
                    >
                      <option value="">Select occupation</option>
                      <option value="student">Student</option>
                      <option value="employed">Employed</option>
                      <option value="self_employed">Self Employed</option>
                      <option value="business">Business</option>
                      <option value="unemployed">Unemployed</option>
                      <option value="retired">Retired</option>
                      <option value="other">Other</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={
                        formData.occupation
                          ? formData.occupation.replace("_", " ").toUpperCase()
                          : ""
                      }
                      disabled
                      className={fieldClasses(true)}
                    />
                  )}
                </div>

                {formData.occupation &&
                  formData.occupation !== "student" &&
                  formData.occupation !== "unemployed" && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Organization / Company
                        </label>
                        <input
                          type="text"
                          value={formData.occupationDetails.companyName || ""}
                          onChange={(e) =>
                            handleOccupationDetailsChange(
                              "companyName",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Designation / Position
                        </label>
                        <input
                          type="text"
                          value={formData.occupationDetails.position || ""}
                          onChange={(e) =>
                            handleOccupationDetailsChange(
                              "position",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Years of Experience
                        </label>
                        <input
                          type="number"
                          value={
                            formData.occupationDetails.yearsOfExperience || ""
                          }
                          onChange={(e) =>
                            handleOccupationDetailsChange(
                              "yearsOfExperience",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                          Industry
                        </label>
                        <input
                          type="text"
                          value={formData.occupationDetails.industry || ""}
                          onChange={(e) =>
                            handleOccupationDetailsChange(
                              "industry",
                              e.target.value
                            )
                          }
                          disabled={!isEditing}
                          className={fieldClasses(!isEditing)}
                        />
                      </div>
                    </>
                  )}
              </div>
            </section>

            {/* 05 — Interests & Hobbies */}
            <section
              id="interests-info"
              className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200/80 dark:border-slate-800">
                <Heart className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                  Interests &amp; Hobbies
                </h2>
              </div>

              {isEditing ? (
                <div>
                  <input
                    type="text"
                    value={formData.interests.join(", ")}
                    onChange={handleInterestsChange}
                    className={fieldClasses(false)}
                    placeholder="e.g., Architecture, Community Welfare, Cricket, Photography"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Separate multiple interests with commas.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {formData.interests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                  {formData.interests.length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No interests added yet.
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Bottom Sticky-Style Save Bar when Editing */}
            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || uploadingImage}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading || uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
