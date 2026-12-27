import { Component, type ComponentProps } from 'react';
import DesktopApp from './DesktopApp';

type DesktopClientGateProps = ComponentProps<typeof DesktopApp>;

interface DesktopClientGateState {
  mounted: boolean;
}

export default class DesktopClientGate extends Component<
  DesktopClientGateProps,
  DesktopClientGateState
> {
  state: DesktopClientGateState = { mounted: false };

  componentDidMount() {
    this.setState({ mounted: true });
  }

  render() {
    return this.state.mounted ? <DesktopApp {...this.props} /> : null;
  }
}
