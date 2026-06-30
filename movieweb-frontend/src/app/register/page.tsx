"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/app/components/Toast";

import api from "../lib/api";

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await api.post("/auth/register", data);
      showToast("Registration successful. Please log in.", "success");
      router.push("/login");
    } catch (error: any) {
      showToast(error.response?.data?.message || "Registration failed", "error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-card border border-border p-8 rounded-xl w-[420px]"
      >
        <h1 className="text-3xl text-foreground font-bold mb-8">Register</h1>

        <input
          {...register("name")}
          placeholder="Full Name"
          className="w-full p-3 rounded bg-background border border-border text-foreground mb-2"
        />
        <p className="text-red-500 mb-3">{errors.name?.message}</p>

        <input
          {...register("email")}
          placeholder="Email"
          className="w-full p-3 rounded bg-background border border-border text-foreground mb-2"
        />
        <p className="text-red-500 mb-3">{errors.email?.message}</p>

        <input
          {...register("password")}
          type="password"
          placeholder="Password"
          className="w-full p-3 rounded bg-background border border-border text-foreground mb-2"
        />
        <p className="text-red-500 mb-5">{errors.password?.message}</p>

        <button
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary-dark py-3 rounded text-white"
        >
          {isSubmitting ? "Loading..." : "Register"}
        </button>

        <p className="text-muted mt-6 text-center">
          Already have an account?
          <Link href="/login" className="text-primary ml-2">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}