import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import {
  useBuyerJourneyIntercept,
  useShippingAddress,
  useExtensionEditor,
  useExtensionCapability,
} from '@shopify/ui-extensions/checkout/preact';

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const editorType = useExtensionEditor()?.type;
  const blockProgressGranted = useExtensionCapability('block_progress');
  
  // Always call hooks at the top level (required by React/Preact rules)
  const address = useShippingAddress();
  const address1 = address?.address1 || '';
  const address2 = address?.address2 || '';
  
  const MAX_LENGTH = 35;
  
  // Clean addresses by replacing commas and whitespace with single space
  const cleanAddress1 = address1.replace(/,\s*/g, ' ').trim();
  const cleanAddress2 = address2.replace(/,\s*/g, ' ').trim();
  
  // Check if cleaned addresses exceed max length
  const isAddress1TooLong = cleanAddress1 && cleanAddress1.length > MAX_LENGTH;
  const isAddress2TooLong = cleanAddress2 && cleanAddress2.length > MAX_LENGTH;
  const hasValidationError = isAddress1TooLong || isAddress2TooLong;

  // Intercept buyer journey to block checkout if validation fails
  useBuyerJourneyIntercept(({ canBlockProgress }) => {
    // Read the current address value inside the callback
    const currentAddress = shopify.shippingAddress?.value;
    const currentAddress1 = currentAddress?.address1 || '';
    const currentAddress2 = currentAddress?.address2 || '';
    
    // Clean addresses
    const cleanedAddress1 = currentAddress1.replace(/,\s*/g, ' ').trim();
    const cleanedAddress2 = currentAddress2.replace(/,\s*/g, ' ').trim();
    
    // Check lengths
    const isAddress1TooLong = cleanedAddress1.length > MAX_LENGTH;
    const isAddress2TooLong = cleanedAddress2.length > MAX_LENGTH;
    
    const errors = [];
    
    if (canBlockProgress) {
      if (isAddress1TooLong) {
        errors.push({
          message: `Address must be ${MAX_LENGTH} characters or less and must not contain any commas. Current length: ${cleanedAddress1.length}`,
          target: '$.cart.deliveryGroups[0].deliveryAddress.address1',
        });
      }
      
      if (isAddress2TooLong) {
        errors.push({
          message: `Address must be ${MAX_LENGTH} characters or less and must not contain any commas. Current length: ${cleanedAddress2.length}`,
          target: '$.cart.deliveryGroups[0].deliveryAddress.address2',
        });
      }
      
      if (errors.length > 0) {
        return {
          behavior: 'block',
          reason: 'Address fields exceed maximum length',
          errors: errors,
        };
      }
    }
    
    return {
      behavior: 'allow',
    };
  });

  return (
    <>
      {/* Show permission error if address access fails */}
      {!address && (
        <s-banner tone="critical" heading="Permission Required">
          This extension needs shipping address permissions. Please grant "Level 2 Protected Customer Data" access in your app settings.
        </s-banner>
      )}
      
      {/* Show critical error when address1 is too long */}
      {/* {isAddress1TooLong && cleanAddress1 ? (
        <s-banner tone="critical" heading="Address Line 1 Validation Error">
          Address line 1 must be {MAX_LENGTH} characters or less after cleaning. Current length:{' '}
          {cleanAddress1.length} characters. Please shorten your address to continue.
        </s-banner>
      ) : null} */}
      
      {/* Show critical error when address2 is too long */}
      {/* {isAddress2TooLong && cleanAddress2 ? (
        <s-banner tone="critical" heading="Address Line 2 Validation Error">
          Address line 2 (apartment, suite, etc.) must be {MAX_LENGTH} characters or less after cleaning. Current length:{' '}
          {cleanAddress2.length} characters. Please shorten your address to continue.
        </s-banner>
      ) : null} */}
      
      {editorType === 'checkout' && !blockProgressGranted ? (
        <s-banner tone="warning" heading="This app may be misconfigured">
          To allow this app to block checkout, enable this behavior in "Checkout
          behavior" settings.
        </s-banner>
      ) : null}
    </>
  );
}




