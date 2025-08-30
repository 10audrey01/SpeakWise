'use client';
import React from 'react';
import { createAlertDialog } from '@gluestack-ui/alert-dialog';
import { tva } from '@gluestack-ui/nativewind-utils/tva';
import { withStyleContext } from '@gluestack-ui/nativewind-utils/withStyleContext';
import { cssInterop } from 'nativewind';
import { View, Pressable } from 'react-native';
import type { VariantProps } from '@gluestack-ui/nativewind-utils';

const SCOPE = 'ALERT_DIALOG';

const alertDialogStyle = tva({
  base: 'group/alertdialog w-full h-full web:pointer-events-none',
});

const alertDialogBackdropStyle = tva({
  base: 'absolute left-0 top-0 right-0 bottom-0 bg-background-dark web:cursor-default web:pointer-events-auto web:animate-in web:fade-in-0',
  variants: {
    variant: {
      default: 'bg-black/50',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const alertDialogContentStyle = tva({
  base: 'bg-background-0 rounded-lg p-6 m-4 web:pointer-events-auto web:animate-in web:fade-in-0 web:zoom-in-95',
  variants: {
    size: {
      xs: 'max-w-xs',
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const alertDialogHeaderStyle = tva({
  base: 'flex flex-row justify-between items-center mb-4',
});

const alertDialogBodyStyle = tva({
  base: 'mb-6',
});

const alertDialogFooterStyle = tva({
  base: 'flex flex-row justify-end space-x-3',
});

const alertDialogCloseButtonStyle = tva({
  base: 'group/alertdialog-close-button rounded p-2 web:outline-0 web:cursor-pointer',
});

type IAlertDialogProps = React.ComponentProps<typeof View> &
  VariantProps<typeof alertDialogStyle>;

type IAlertDialogBackdropProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof alertDialogBackdropStyle>;

type IAlertDialogContentProps = React.ComponentProps<typeof View> &
  VariantProps<typeof alertDialogContentStyle>;

type IAlertDialogHeaderProps = React.ComponentProps<typeof View> &
  VariantProps<typeof alertDialogHeaderStyle>;

type IAlertDialogBodyProps = React.ComponentProps<typeof View> &
  VariantProps<typeof alertDialogBodyStyle>;

type IAlertDialogFooterProps = React.ComponentProps<typeof View> &
  VariantProps<typeof alertDialogFooterStyle>;

type IAlertDialogCloseButtonProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof alertDialogCloseButtonStyle>;

const AlertDialogComponent = withStyleContext(View, SCOPE);

const AlertDialogBackdrop = React.forwardRef<
  React.ElementRef<typeof Pressable>,
  IAlertDialogBackdropProps
>(({ className, variant, ...props }, ref) => {
  return (
    <Pressable
      ref={ref}
      className={alertDialogBackdropStyle({ variant, class: className })}
      {...props}
    />
  );
});

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof View>,
  IAlertDialogContentProps
>(({ className, size, ...props }, ref) => {
  return (
    <View
      ref={ref}
      className={alertDialogContentStyle({ size, class: className })}
      {...props}
    />
  );
});

const AlertDialogHeader = React.forwardRef<
  React.ElementRef<typeof View>,
  IAlertDialogHeaderProps
>(({ className, ...props }, ref) => {
  return (
    <View
      ref={ref}
      className={alertDialogHeaderStyle({ class: className })}
      {...props}
    />
  );
});

const AlertDialogBody = React.forwardRef<
  React.ElementRef<typeof View>,
  IAlertDialogBodyProps
>(({ className, ...props }, ref) => {
  return (
    <View
      ref={ref}
      className={alertDialogBodyStyle({ class: className })}
      {...props}
    />
  );
});

const AlertDialogFooter = React.forwardRef<
  React.ElementRef<typeof View>,
  IAlertDialogFooterProps
>(({ className, ...props }, ref) => {
  return (
    <View
      ref={ref}
      className={alertDialogFooterStyle({ class: className })}
      {...props}
    />
  );
});

const AlertDialogCloseButton = React.forwardRef<
  React.ElementRef<typeof Pressable>,
  IAlertDialogCloseButtonProps
>(({ className, ...props }, ref) => {
  return (
    <Pressable
      ref={ref}
      className={alertDialogCloseButtonStyle({ class: className })}
      {...props}
    />
  );
});

const UIAlertDialog = createAlertDialog({
  Root: AlertDialogComponent,
  Backdrop: AlertDialogBackdrop,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Body: AlertDialogBody,
  Footer: AlertDialogFooter,
  CloseButton: AlertDialogCloseButton,
});

cssInterop(AlertDialogComponent, { className: 'style' });
cssInterop(AlertDialogBackdrop, { className: 'style' });
cssInterop(AlertDialogContent, { className: 'style' });
cssInterop(AlertDialogHeader, { className: 'style' });
cssInterop(AlertDialogBody, { className: 'style' });
cssInterop(AlertDialogFooter, { className: 'style' });
cssInterop(AlertDialogCloseButton, { className: 'style' });

type AlertDialogComponentType = React.ComponentType<IAlertDialogProps> & {
  Backdrop: React.ComponentType<IAlertDialogBackdropProps>;
  Content: React.ComponentType<IAlertDialogContentProps>;
  Header: React.ComponentType<IAlertDialogHeaderProps>;
  Body: React.ComponentType<IAlertDialogBodyProps>;
  Footer: React.ComponentType<IAlertDialogFooterProps>;
  CloseButton: React.ComponentType<IAlertDialogCloseButtonProps>;
};

const AlertDialog = UIAlertDialog as AlertDialogComponentType;

AlertDialog.displayName = 'AlertDialog';
AlertDialog.Backdrop.displayName = 'AlertDialog.Backdrop';
AlertDialog.Content.displayName = 'AlertDialog.Content';
AlertDialog.Header.displayName = 'AlertDialog.Header';
AlertDialog.Body.displayName = 'AlertDialog.Body';
AlertDialog.Footer.displayName = 'AlertDialog.Footer';
AlertDialog.CloseButton.displayName = 'AlertDialog.CloseButton';

export {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogCloseButton,
};
