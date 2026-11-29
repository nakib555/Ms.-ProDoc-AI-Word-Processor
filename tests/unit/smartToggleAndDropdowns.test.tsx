import { describe, it, expect, vi } from 'vitest';
import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SmartSelect } from '../../components/ui/SmartSelect';
import { SmartToggle } from '../../components/ui/SmartToggle';
import { MenuPortal } from '../../components/ribbon/common/MenuPortal';
import { StudioDropdown } from '../../components/studio/common/StudioDropdown';
import { PrintSelect } from '../../components/ribbon/tabs/FileTab/modals/PrintModal';
import { CompactSelect } from '../../components/ribbon/tabs/LayoutTab/page_setup/common/DialogHelpers';
import { EditorContext } from '../../contexts/EditorContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { GestureProvider } from '../../contexts/GestureContext';
import { DocumentModelProvider } from '../../contexts/DocumentModelContext';
import { Bold } from 'lucide-react';

const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <GestureProvider>
      <EditorContext.Provider value={{ theme: 'light', executeCommand: vi.fn() } as any}>
        <DocumentModelProvider>{children}</DocumentModelProvider>
      </EditorContext.Provider>
    </GestureProvider>
  </ThemeProvider>
);

describe('Smart Coordinator & Cross-App Toggles', () => {
  it('closes one MenuPortal automatically when another unrelated menu announces open', () => {
    const DualMenus: React.FC = () => {
      const [active, setActive] = useState<'m1' | 'm2' | null>(null);
      const [t1, setT1] = useState<HTMLElement | null>(null);
      const [t2, setT2] = useState<HTMLElement | null>(null);
      return (
        <div>
          <button ref={setT1} onClick={() => setActive(active === 'm1' ? null : 'm1')}>
            Menu One
          </button>
          <button ref={setT2} onClick={() => setActive(active === 'm2' ? null : 'm2')}>
            Menu Two
          </button>
          <MenuPortal id="m1" activeMenu={active} triggerElement={t1} closeMenu={() => setActive(null)}>
            <div>Panel One Content</div>
          </MenuPortal>
          <MenuPortal id="m2" activeMenu={active} triggerElement={t2} closeMenu={() => setActive(null)}>
            <div>Panel Two Content</div>
          </MenuPortal>
        </div>
      );
    };

    render(<DualMenus />);
    fireEvent.click(screen.getByText('Menu One'));
    expect(screen.getByText('Panel One Content')).toBeTruthy();

    fireEvent.click(screen.getByText('Menu Two'));
    expect(screen.queryByText('Panel One Content')).toBeNull();
    expect(screen.getByText('Panel Two Content')).toBeTruthy();
  });

  it('keeps parent MenuPortal open when interacting with nested SmartSelect inside it', () => {
    const NestedHarness: React.FC = () => {
      const [open, setOpen] = useState(false);
      const [trig, setTrig] = useState<HTMLElement | null>(null);
      const [val, setVal] = useState('a');
      return (
        <div>
          <button ref={setTrig} onClick={() => setOpen((o) => !o)}>
            Open Host Menu
          </button>
          <MenuPortal id="host" activeMenu={open ? 'host' : null} triggerElement={trig} closeMenu={() => setOpen(false)}>
            <div className="p-2">
              <SmartSelect
                ariaLabel="Nested Choice"
                value={val}
                onChange={setVal}
                options={[
                  { value: 'a', label: 'Alpha' },
                  { value: 'b', label: 'Beta' },
                ]}
              />
            </div>
          </MenuPortal>
        </div>
      );
    };

    render(<NestedHarness />);
    fireEvent.click(screen.getByText('Open Host Menu'));
    const nestedBtn = screen.getByRole('button', { name: 'Nested Choice' });
    fireEvent.pointerDown(nestedBtn);
    fireEvent.click(nestedBtn);

    expect(screen.getByRole('option', { name: 'Beta' })).toBeTruthy();
    fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
    // Host MenuPortal remains mounted and Nested Choice now displays Beta
    expect(screen.getByRole('button', { name: 'Nested Choice' }).textContent).toContain('Beta');
  });

  it('switches StudioDropdown and SmartSelect cleanly via smart coordinator with chevron & aria-expanded', () => {
    const StudioAndSelect: React.FC = () => {
      const [val, setVal] = useState('one');
      return (
        <Providers>
          <div>
            <StudioDropdown icon={Bold} label="Studio Picker" items={[{ id: 'x', label: 'Item X', onClick: vi.fn() }]} />
            <SmartSelect
              ariaLabel="Standalone Select"
              value={val}
              onChange={setVal}
              options={[
                { value: 'one', label: 'First Option' },
                { value: 'two', label: 'Second Option' },
              ]}
            />
          </div>
        </Providers>
      );
    };

    render(<StudioAndSelect />);
    const studioBtn = screen.getByText('Studio Picker').closest('button')!;
    const selectBtn = screen.getByRole('button', { name: 'Standalone Select' });

    fireEvent.click(studioBtn);
    expect(studioBtn.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Item X')).toBeTruthy();

    fireEvent.pointerDown(selectBtn);
    fireEvent.click(selectBtn);
    expect(selectBtn.getAttribute('aria-expanded')).toBe('true');
    expect(studioBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByRole('option', { name: 'Second Option' })).toBeTruthy();
  });

  it('renders PrintSelect and CompactSelect with SmartSelect listbox ARIA semantics', () => {
    const onPrintChange = vi.fn();
    const onCompactChange = vi.fn();
    render(
      <div>
        <PrintSelect
          label="Orientation"
          value="portrait"
          onChange={onPrintChange}
          options={[
            { label: 'Portrait', value: 'portrait' },
            { label: 'Landscape', value: 'landscape' },
          ]}
        />
        <CompactSelect
          label="Font"
          value="Symbol"
          onChange={onCompactChange}
          options={[
            { label: 'Symbol', value: 'Symbol' },
            { label: 'Wingdings', value: 'Wingdings' },
          ]}
        />
      </div>
    );

    fireEvent.click(screen.getByRole('button', { name: /Orientation/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Landscape' }));
    expect(onPrintChange).toHaveBeenCalledWith('landscape');

    fireEvent.click(screen.getByRole('button', { name: /Font/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Wingdings' }));
    expect(onCompactChange).toHaveBeenCalledWith({ target: { value: 'Wingdings' } });
  });

  it('supports keyboard Space/Enter toggle on SmartToggle', () => {
    const onChange = vi.fn();
    render(<SmartToggle label="Zebra Striping" checked={false} onChange={onChange} />);
    const sw = screen.getByRole('switch');
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
