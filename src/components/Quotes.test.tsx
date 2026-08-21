import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Quotes from './Quotes';

describe('Quotes', () => {
  it('shows an empty state when the array is empty', () => {
    render(<Quotes quotes={[]} />);

    expect(screen.getByText(/no quotes yet/i)).toBeInTheDocument();
  });
});
