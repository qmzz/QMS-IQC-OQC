'use server';
import { signIn } from 'next-auth/react';

export async function loginAction(fd: FormData) {
  await signIn('credentials', {
    email: fd.get('email'),
    password: fd.get('password'),
    callbackUrl: '/',
  });
}
