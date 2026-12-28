"use client";

import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { Button, FormField, Input } from "@/app/admin/components";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await res.json();

      if (data.success) {
        // Full load: the router cache may hold a logged-out redirect prefetched by SideMenu.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/admin/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md py-6 sm:py-12">
      <h1 className="text-4xl font-bold leading-tight">Admin sign in</h1>
      <p className="mt-2 text-lg text-muted-foreground">Sign in to add and edit quizzes.</p>

      <form className="mt-6 space-y-6 rounded-xl border border-border bg-card p-6" onSubmit={handleSubmit}>
        {error && (
          <p id="login-error" role="alert" className="flex items-center gap-2 text-lg font-medium text-danger">
            <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <FormField label="Username" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="text"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={error ? "login-error" : undefined}
          />
        </FormField>

        <FormField label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={error ? "login-error" : undefined}
          />
        </FormField>

        <Button type="submit" isLoading={isLoading} className="w-full">
          {isLoading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
