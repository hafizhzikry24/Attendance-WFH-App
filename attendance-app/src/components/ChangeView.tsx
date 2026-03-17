import { useMap } from 'react-leaflet';

interface ChangeViewProps {
    center: [number, number];
}

const ChangeView: React.FC<ChangeViewProps> = ({ center }) => {
    const map = useMap();
    map.setView(center);
    return null;
};

export default ChangeView;
