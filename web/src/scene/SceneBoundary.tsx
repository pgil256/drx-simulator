import { Component, type ReactNode } from 'react';
import { canDraw3d } from './canDraw3d';

type Props = { children: ReactNode; canDraw?: boolean };

/** Keeps the rest of the page working when the 3D picture cannot be shown. */
export class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  private canDraw = this.props.canDraw ?? canDraw3d();

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.canDraw) {
      return <Message>This browser cannot show the 3D machine. Everything else still works.</Message>;
    }
    if (this.state.failed) {
      return <Message>The 3D machine did not load. Reload the page to try again.</Message>;
    }
    return this.props.children;
  }
}

function Message({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="absolute inset-0 grid place-items-center p-8 text-center text-muted">
      {children}
    </p>
  );
}
