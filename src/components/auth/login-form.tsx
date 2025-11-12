'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AtSign, Lock } from 'lucide-react';
import Link from 'next/link';

export default function LoginForm() {
  return (
    <Card className="shadow-2xl shadow-primary/10">
      <CardHeader>
        <CardTitle>Login</CardTitle>
        <CardDescription>
          Enter your credentials to access your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="email" type="email" placeholder="your@email.com" className="pl-10" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
           <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="password" type="password" placeholder="••••••••" className="pl-10" />
          </div>
        </div>
        <Button className="w-full rounded-full">Login</Button>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Separator />
        <p className="text-sm text-muted-foreground">Quick test login:</p>
        <div className="grid w-full grid-cols-2 gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard">Admin</Link>
          </Button>
          <Button variant="outline">Member</Button>
          <Button variant="outline">Moderator</Button>
          <Button variant="outline">Developer</Button>
        </div>
      </CardFooter>
    </Card>
  );
}
