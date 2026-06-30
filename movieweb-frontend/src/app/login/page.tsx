"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/app/components/Toast";

import api from "../lib/api";
import { saveToken, saveUser } from "@/app/lib/auth";

const schema = z.object({
  email: z.string().email("Invalid Email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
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
      const res = await api.post("/auth/login", data);
      const { access_token, user } = res.data.data;
      saveToken(access_token);
      saveUser(user);
      showToast("Login successful", "success");
      router.push("/");
    } catch (err: any) {
      showToast(err.response?.data?.message || "Login failed", "error");
    }
  };

  return (
    <div className="min-h-screen bg-background flex justify-center items-center">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-card border border-border p-8 rounded-xl w-[420px]"
      >
        <h1 className="text-foreground text-3xl font-bold mb-8">Login</h1>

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
        <p className="text-red-500 mb-6">{errors.password?.message}</p>

        <button
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg"
        >
          {isSubmitting ? "Loading..." : "Login"}
        </button>

        <p className="text-muted mt-6 text-center">
          Don't have an account?
          <Link href="/register" className="text-primary ml-2">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}