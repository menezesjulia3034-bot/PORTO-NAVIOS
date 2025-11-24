/**
 * Sistema de Armazenamento com LocalStorage
 * Gerencia dados de portos e medições de calado
 */

const STORAGE_KEYS = {
    PORTS: 'draft_monitor_ports',
    MEASUREMENTS: 'draft_monitor_measurements',
    GALLERY: 'draft_monitor_gallery'
};

// ========================================
// PORTOS
// ========================================

class PortsStorage {
    static getAll() {
        const data = localStorage.getItem(STORAGE_KEYS.PORTS);
        const result = data ? JSON.parse(data) : this.getDefaultPorts();
        console.log('💾 [Storage] Portos obtidos:', result);
        return result;
    }

    static getDefaultPorts() {
        const defaultPorts = [
            {
                id: Date.now() + 1,
                name: 'Porto de Santos',
                location: 'São Paulo, SP',
                depth: 15.5,
                maxDraft: 14.0,
                averageTide: 1.2,
                coordinates: '-23.9505, -46.2646'
            },
            {
                id: Date.now() + 2,
                name: 'Porto do Rio de Janeiro',
                location: 'Rio de Janeiro, RJ',
                depth: 18.0,
                maxDraft: 16.5,
                averageTide: 1.5,
                coordinates: '-22.8792, -43.1961'
            },
            {
                id: Date.now() + 3,
                name: 'Porto de Paranaguá',
                location: 'Paraná, PR',
                depth: 14.0,
                maxDraft: 13.0,
                averageTide: 1.0,
                coordinates: '-25.5095, -48.5061'
            },
            {
                id: Date.now() + 4,
                name: 'Porto de Itajaí',
                location: 'Santa Catarina, SC',
                depth: 16.0,
                maxDraft: 15.0,
                averageTide: 1.3,
                coordinates: '-26.9124, -48.6621'
            },
            {
                id: Date.now() + 5,
                name: 'Porto de São Luís',
                location: 'Maranhão, MA',
                depth: 20.0,
                maxDraft: 18.5,
                averageTide: 2.0,
                coordinates: '-2.8967, -44.2942'
            }
        ];
        this.save(defaultPorts);
        return defaultPorts;
    }

    static save(ports) {
        console.log('💾 [Storage] Salvando portos:', ports);
        localStorage.setItem(STORAGE_KEYS.PORTS, JSON.stringify(ports));
        console.log('✅ [Storage] Portos salvos com sucesso');
    }

    static add(port) {
        console.log('➕ [Storage] Adicionando novo porto:', port);
        const ports = this.getAll();
        port.id = Date.now();
        ports.push(port);
        this.save(ports);
        console.log('✅ [Storage] Porto adicionado com ID:', port.id);
        return port;
    }

    static update(id, updatedPort) {
        const ports = this.getAll();
        const index = ports.findIndex(p => p.id === id);
        if (index !== -1) {
            ports[index] = { ...ports[index], ...updatedPort, id };
            this.save(ports);
            return ports[index];
        }
        return null;
    }

    static delete(id) {
        const ports = this.getAll();
        const filtered = ports.filter(p => p.id !== id);
        this.save(filtered);
    }

    static getById(id) {
        const ports = this.getAll();
        return ports.find(p => p.id === id);
    }

    static getByName(name) {
        const ports = this.getAll();
        return ports.find(p => p.name.toLowerCase() === name.toLowerCase());
    }
}

// ========================================
// MEDIÇÕES
// ========================================

class MeasurementsStorage {
    static getAll() {
        const data = localStorage.getItem(STORAGE_KEYS.MEASUREMENTS);
        const result = data ? JSON.parse(data) : [];
        console.log('💾 [Storage] Medições obtidas:', result.length, result);
        return result;
    }

    static save(measurements) {
        console.log('💾 [Storage] Salvando medições:', measurements.length);
        localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(measurements));
        console.log('✅ [Storage] Medições salvas com sucesso');
    }

    static add(measurement) {
        console.log('➕ [Storage] Adicionando nova medição:', measurement);
        const measurements = this.getAll();
        measurement.id = Date.now();
        measurements.push(measurement);
        this.save(measurements);
        console.log('✅ [Storage] Medição adicionada com ID:', measurement.id);
        return measurement;
    }

    static delete(id) {
        const measurements = this.getAll();
        const filtered = measurements.filter(m => m.id !== id);
        this.save(filtered);
    }

    static getById(id) {
        const measurements = this.getAll();
        return measurements.find(m => m.id === id);
    }

    static getRecent(limit = 5) {
        const measurements = this.getAll();
        return measurements.slice(-limit).reverse();
    }

    static getByShip(shipName) {
        const measurements = this.getAll();
        return measurements.filter(m => 
            m.shipName.toLowerCase().includes(shipName.toLowerCase())
        );
    }

    static getByPort(portName) {
        const measurements = this.getAll();
        return measurements.filter(m => m.port === portName);
    }

    static getByStatus(status) {
        const measurements = this.getAll();
        return measurements.filter(m => m.status === status);
    }

    static getFiltered(filters) {
        let measurements = this.getAll();

        if (filters.ship) {
            measurements = measurements.filter(m =>
                m.shipName.toLowerCase().includes(filters.ship.toLowerCase())
            );
        }

        if (filters.port) {
            measurements = measurements.filter(m => m.port === filters.port);
        }

        if (filters.status) {
            measurements = measurements.filter(m => m.status === filters.status);
        }

        if (filters.dateFrom) {
            measurements = measurements.filter(m => m.date >= filters.dateFrom);
        }

        if (filters.dateTo) {
            measurements = measurements.filter(m => m.date <= filters.dateTo);
        }

        return measurements;
    }

    static getStatistics() {
        const measurements = this.getAll();
        const okCount = measurements.filter(m => m.status === 'ok').length;
        const warningCount = measurements.filter(m => m.status === 'warning').length;
        const total = measurements.length;

        return {
            total,
            ok: okCount,
            warning: warningCount,
            complianceRate: total > 0 ? Math.round((okCount / total) * 100) : 0
        };
    }
}

// ========================================
// GALERIA
// ========================================

class GalleryStorage {
    static getAll() {
        const data = localStorage.getItem(STORAGE_KEYS.GALLERY);
        return data ? JSON.parse(data) : [];
    }

    static save(gallery) {
        localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(gallery));
    }

    static add(mediaItem) {
        const gallery = this.getAll();
        mediaItem.id = Date.now();
        mediaItem.uploadDate = new Date().toISOString();
        gallery.push(mediaItem);
        this.save(gallery);
        return mediaItem;
    }

    static delete(id) {
        const gallery = this.getAll();
        const filtered = gallery.filter(m => m.id !== id);
        this.save(filtered);
    }

    static getById(id) {
        const gallery = this.getAll();
        return gallery.find(m => m.id === id);
    }

    static getByShip(shipName) {
        const gallery = this.getAll();
        return gallery.filter(m =>
            m.ship.toLowerCase().includes(shipName.toLowerCase())
        );
    }
}

// ========================================
// UTILITÁRIOS
// ========================================

class StorageUtils {
    static clearAll() {
        localStorage.removeItem(STORAGE_KEYS.PORTS);
        localStorage.removeItem(STORAGE_KEYS.MEASUREMENTS);
        localStorage.removeItem(STORAGE_KEYS.GALLERY);
    }

    static exportData() {
        return {
            ports: PortsStorage.getAll(),
            measurements: MeasurementsStorage.getAll(),
            gallery: GalleryStorage.getAll(),
            exportDate: new Date().toISOString()
        };
    }

    static importData(data) {
        if (data.ports) PortsStorage.save(data.ports);
        if (data.measurements) MeasurementsStorage.save(data.measurements);
        if (data.gallery) GalleryStorage.save(data.gallery);
    }

    static getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return (total / 1024).toFixed(2) + ' KB';
    }
}
