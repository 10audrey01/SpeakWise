'use client';
import React from 'react';
import { createAlertDialog } from '@gluestack-ui/alert-dialog';
import { tva } from '@gluestack-ui/nativewind-utils/tva';
import { withStyleContext } from '@gluestack-ui/nativewind-utils/withStyleContext';
import { cssInterop } from 'nativewind';
import { View, Pressable } from 'react-native';
import type { VariantProps } from '@gluestack-ui/nativewind-utils';

// Scope identifier for the AlertDialog component context
const SCOPE = 'ALERT_DIALOG';

// Style definitions using Tailwind Variant Authority (tva)
// These define the base styles and variants for each AlertDialog component

// Main container style - covers full screen and disables pointer events on web
const alertDialogStyle = tva({
  base: 'group/alertdialog w-full h-full web:pointer-events-none',
});

// Backdrop overlay style - creates the semi-transparent background
const alertDialogBackdropStyle = tva({
  base: 'absolute left-0 top-0 right-0 bottom-0 bg-background-dark web:cursor-default web:pointer-events-auto web:animate-in web:fade-in-0',
  variants: {
    variant: {
      default: 'bg-black/50', // 50% opacity black overlay
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Content container style - the actual dialog box with rounded corners and padding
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

// Header section style - typically contains title and close button
const alertDialogHeaderStyle = tva({
  base: 'flex flex-row justify-between items-center mb-4',
});

// Body section style - contains the main content/message
const alertDialogBodyStyle = tva({
  base: 'mb-6',
});

// Footer section style - typically contains action buttons
const alertDialogFooterStyle = tva({
  base: 'flex flex-row justify-end space-x-3',
});

// Close button style - styling for the close/dismiss button
const alertDialogCloseButtonStyle = tva({
  base: 'group/alertdialog-close-button rounded p-2 web:outline-0 web:cursor-pointer',
});

// TypeScript type definitions for component props
// These extend the base React Native component props with our custom variants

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

// Base AlertDialog component with style context
const AlertDialogComponent = withStyleContext(View, SCOPE);

// Individual AlertDialog component implementations
// Each component is a forwardRef to allow parent components to access the underlying DOM/native elements

// Backdrop component - renders the semi-transparent overlay behind the dialog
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

// Content component - renders the main dialog container with background and border radius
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

// Header component - typically contains dialog title and close button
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

// Body component - contains the main message or content of the dialog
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

// Footer component - typically contains action buttons (Cancel, Confirm, etc.)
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

// Close button component - specialized button for closing/dismissing the dialog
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

// Create the complete AlertDialog component using Gluestack's factory function
// This combines all the individual components into a cohesive dialog system
const UIAlertDialog = createAlertDialog({
  Root: AlertDialogComponent,
  Backdrop: AlertDialogBackdrop,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Body: AlertDialogBody,
  Footer: AlertDialogFooter,
  CloseButton: AlertDialogCloseButton,
});

// CSS interpolation setup for NativeWind compatibility
// This enables className props to work properly with React Native components
cssInterop(AlertDialogComponent, { className: 'style' });
cssInterop(AlertDialogBackdrop, { className: 'style' });
cssInterop(AlertDialogContent, { className: 'style' });
cssInterop(AlertDialogHeader, { className: 'style' });
cssInterop(AlertDialogBody, { className: 'style' });
cssInterop(AlertDialogFooter, { className: 'style' });
cssInterop(AlertDialogCloseButton, { className: 'style' });

// TypeScript type definition for the complete AlertDialog component
// Defines the main component and all its sub-components with proper typing
type AlertDialogComponentType = React.ComponentType<IAlertDialogProps> & {
  Backdrop: React.ComponentType<IAlertDialogBackdropProps>;
  Content: React.ComponentType<IAlertDialogContentProps>;
  Header: React.ComponentType<IAlertDialogHeaderProps>;
  Body: React.ComponentType<IAlertDialogBodyProps>;
  Footer: React.ComponentType<IAlertDialogFooterProps>;
  CloseButton: React.ComponentType<IAlertDialogCloseButtonProps>;
};

// Cast the UIAlertDialog to our custom type for better TypeScript support
const AlertDialog = UIAlertDialog as AlertDialogComponentType;

// Set display names for better debugging and React DevTools experience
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
