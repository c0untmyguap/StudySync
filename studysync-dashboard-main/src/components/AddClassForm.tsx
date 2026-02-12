import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface AddClassFormProps {
  onClassAdded: () => void;
}

export default function AddClassForm({ onClassAdded }: AddClassFormProps) {
  const [form, setForm] = useState({
    course: "",
    day: "",
    start: "",
    end: "",
    location: ""
  });
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/add_class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        toast({ title: "Success", description: "Class added successfully!" });
        onClassAdded();
        setForm({ course: "", day: "", start: "", end: "", location: "" });
      } else {
        toast({ title: "Error", description: "Failed to add class", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Network error", variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Input name="course" placeholder="Course" value={form.course} onChange={handleChange} />
      <Input name="day" placeholder="Day" value={form.day} onChange={handleChange} />
      <Input name="start" placeholder="Start Time" value={form.start} onChange={handleChange} />
      <Input name="end" placeholder="End Time" value={form.end} onChange={handleChange} />
      <Input name="location" placeholder="Location" value={form.location} onChange={handleChange} />
      <Button type="submit">Add Class</Button>
    </form>
  );
}
