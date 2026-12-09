import React, { useEffect, useRef, useState } from 'react';
import {
  Alert, Modal, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity,
  View, ScrollView, Switch, TextInput, ActivityIndicator
} from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

const ACCENT = '#8CE8FF';

export default function App() {
  const cameraRef = useRef(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  const [mode, setMode] = useState('picture');
  const [zoom, setZoom] = useState(0);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [panel, setPanel] = useState('');
  const [watermark, setWatermark] = useState(true);
  const [watermarkText, setWatermarkText] = useState('HD cam');
  const [proMode, setProMode] = useState(false);
  const [fps, setFps] = useState('30');
  const [focusMessage, setFocusMessage] = useState('AUTO FOCUS');
  const [hiddenOpen, setHiddenOpen] = useState(false);

  useEffect(() => {
    if (!cameraPermission?.granted) requestCameraPermission();
  }, []);

  async function ensureMediaPermission() {
    let p = mediaPermission;
    if (!p?.granted) p = await requestMediaPermission();
    return !!p?.granted;
  }

  async function takePhoto() {
    if (!cameraRef.current || busy) return;
    try {
      setBusy(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 1, skipProcessing: false });
      if (photo?.uri && await ensureMediaPermission()) {
        await MediaLibrary.saveToLibraryAsync(photo.uri);
        Alert.alert('Foto tersimpan', 'Foto HD cam sudah disimpan ke galeri.');
      } else if (photo?.uri) {
        Alert.alert('Foto berhasil', 'Izin galeri belum diberikan. File foto dibuat di sesi kamera.');
      }
    } catch (e) {
      Alert.alert('Gagal mengambil foto', String(e?.message || e));
    } finally { setBusy(false); }
  }

  async function toggleVideo() {
    if (!cameraRef.current || busy) return;
    if (recording) {
      cameraRef.current.stopRecording();
      return;
    }
    const mic = micPermission?.granted ? micPermission : await requestMicPermission();
    if (!mic?.granted) {
      Alert.alert('Izin mikrofon', 'Izinkan mikrofon untuk merekam video dengan suara.');
      return;
    }
    setMode('video');
    setRecording(true);
    try {
      const video = await cameraRef.current.recordAsync({ maxDuration: 180 });
      if (video?.uri && await ensureMediaPermission()) {
        await MediaLibrary.saveToLibraryAsync(video.uri);
        Alert.alert('Video tersimpan', 'Video HD cam sudah disimpan ke galeri.');
      }
    } catch (e) {
      Alert.alert('Rekaman berhenti', String(e?.message || e));
    } finally { setRecording(false); }
  }

  if (!cameraPermission) {
    return <View style={s.center}><ActivityIndicator color={ACCENT}/><Text style={s.muted}>Menyiapkan HD cam...</Text></View>;
  }
  if (!cameraPermission.granted) {
    return (
      <View style={s.center}>
        <Text style={s.brand}>HD cam</Text>
        <Text style={s.muted}>Izinkan akses kamera untuk mulai mengambil foto dan video.</Text>
        <TouchableOpacity style={s.primary} onPress={requestCameraPermission}><Text style={s.darkText}>Izinkan kamera</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="#050B12"/>
      <View style={s.topbar}>
        <View><Text style={s.brand}>HD cam</Text><Text style={s.subbrand}>BY ZAAXD · ZAA STUDIO</Text></View>
        <View style={s.topActions}>
          <TouchableOpacity style={s.glassButton} onPress={() => setPanel('settings')}><Text style={s.icon}>⚙</Text></TouchableOpacity>
          <TouchableOpacity style={s.glassButton} onPress={() => setPanel('ai')}><Text style={s.icon}>AI</Text></TouchableOpacity>
        </View>
      </View>

      <View style={s.cameraFrame}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing}
          flash={flash} mode={mode} zoom={zoom} animateShutter />
        <View pointerEvents="none" style={s.viewfinder}>
          <View style={s.cornerTL}/><View style={s.cornerTR}/><View style={s.cornerBL}/><View style={s.cornerBR}/>
          <View style={s.centerCross}><View style={s.crossH}/><View style={s.crossV}/></View>
        </View>
        <View style={s.cameraTopOverlay}>
          <Text style={s.pill}>{proMode ? 'PRO' : 'AUTO'} · {fps} FPS</Text>
          <Text style={s.pill}>{flash.toUpperCase()} FLASH</Text>
        </View>
        {watermark && <View style={s.watermark}><Text style={s.watermarkMain}>{watermarkText || 'HD cam'}</Text><Text style={s.watermarkSub}>HD cam · ZAA STUDIO</Text></View>}
        <TouchableOpacity style={s.focusHint} onPress={() => setFocusMessage('FOCUS DIATUR OTOMATIS')}><Text style={s.focusText}>{focusMessage}</Text></TouchableOpacity>
      </View>

      <View style={s.controls}>
        <View style={s.quickRow}>
          <TouchableOpacity style={s.quick} onPress={() => setFlash(flash === 'off' ? 'on' : 'off')}><Text style={s.quickIcon}>⚡</Text><Text style={s.quickLabel}>Flash</Text></TouchableOpacity>
          <TouchableOpacity style={s.quick} onPress={() => setZoom(zoom === 0 ? 0.35 : zoom === 0.35 ? 0.7 : 0)}><Text style={s.quickIcon}>⌕</Text><Text style={s.quickLabel}>{zoom === 0 ? '1×' : zoom === 0.35 ? '1.5×' : '2×'}</Text></TouchableOpacity>
          <TouchableOpacity style={s.quick} onPress={() => setProMode(!proMode)}><Text style={s.quickIcon}>✦</Text><Text style={s.quickLabel}>{proMode ? 'Pro ON' : 'Pro'}</Text></TouchableOpacity>
          <TouchableOpacity style={s.quick} onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}><Text style={s.quickIcon}>⇄</Text><Text style={s.quickLabel}>Balik</Text></TouchableOpacity>
        </View>
        <View style={s.modeRow}>
          <TouchableOpacity onPress={() => setMode('picture')}><Text style={[s.modeText, mode === 'picture' && s.modeActive]}>FOTO</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => setMode('video')}><Text style={[s.modeText, mode === 'video' && s.modeActive]}>VIDEO</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Cinematic', 'Mode cinematic lanjutan masih dalam pengembangan.') }><Text style={s.modeText}>CINEMATIC</Text></TouchableOpacity>
        </View>
        <View style={s.shutterRow}>
          <TouchableOpacity style={s.sideButton} onPress={() => setPanel('gallery')}><Text style={s.sideIcon}>▧</Text><Text style={s.sideLabel}>Galeri</Text></TouchableOpacity>
          {mode === 'picture' ? (
            <TouchableOpacity style={s.shutterOuter} onPress={takePhoto} disabled={busy}>
              <View style={s.shutterInner}>{busy && <ActivityIndicator color="#06111A"/>}</View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[s.shutterOuter, recording && s.recording]} onPress={toggleVideo}>
              <View style={[s.shutterInner, recording && s.recordingInner]}/>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.sideButton} onPress={() => setPanel('watermark')}><Text style={s.sideIcon}>◈</Text><Text style={s.sideLabel}>Watermark</Text></TouchableOpacity>
        </View>
        <Text style={s.hint}>{recording ? '● SEDANG MEREKAM — ketuk tombol untuk berhenti' : 'Ketuk tombol utama untuk mengambil gambar'}</Text>
      </View>

      <View style={s.bottomBar}>
        <Text style={s.bottomText}>HD CAM</Text>
        <TouchableOpacity onPress={() => setHiddenOpen(!hiddenOpen)}><Text style={s.secret}>•••</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setPanel('updates')}><Text style={s.bottomText}>UPDATE ↗</Text></TouchableOpacity>
      </View>

      {hiddenOpen && <View style={s.hiddenMenu}>
        <Text style={s.panelTitle}>FITUR TERSEMBUNYI</Text>
        {['Edit foto & video · Dalam pengembangan','Catur · Dalam pengembangan','Mancing ikan · Dalam pengembangan','Ular Nokia · Dalam pengembangan','Virtual pet · Dalam pengembangan','Plant defense · Dalam pengembangan'].map(x => <Text key={x} style={s.menuLine}>◇  {x}</Text>)}
        <TouchableOpacity onPress={() => setHiddenOpen(false)}><Text style={s.closeText}>TUTUP</Text></TouchableOpacity>
      </View>}

      <Modal visible={!!panel} transparent animationType="slide" onRequestClose={() => setPanel('')}>
        <View style={s.modalShade}><View style={s.panel}>
          <View style={s.panelHeader}><Text style={s.panelTitle}>{panel === 'settings' ? 'PENGATURAN' : panel === 'ai' ? 'TANYA AI' : panel === 'watermark' ? 'WATERMARK' : panel === 'gallery' ? 'GALERI' : 'ZAA STUDIO'}</Text>
            <TouchableOpacity onPress={() => setPanel('')}><Text style={s.closeText}>TUTUP ✕</Text></TouchableOpacity></View>
          <ScrollView>
            {panel === 'settings' && <>
              <Setting label="Mode Pro" value={proMode} onValueChange={setProMode}/>
              <Setting label="Watermark aktif" value={watermark} onValueChange={setWatermark}/>
              <Text style={s.fieldLabel}>Kecepatan FPS (label pengaturan)</Text>
              <View style={s.choiceRow}>{['24','30','60'].map(v => <TouchableOpacity key={v} onPress={() => setFps(v)} style={[s.choice, fps === v && s.choiceOn]}><Text style={s.choiceText}>{v} FPS</Text></TouchableOpacity>)}</View>
              <Text style={s.smallNote}>FPS yang benar-benar tersedia mengikuti kemampuan perangkat dan kamera.</Text>
              <Text style={s.smallNote}>Stabilisasi video mengikuti dukungan perangkat. Kontrol manual lanjutan akan ditambahkan.</Text>
            </>}
            {panel === 'watermark' && <>
              <Setting label="Aktifkan watermark" value={watermark} onValueChange={setWatermark}/>
              <Text style={s.fieldLabel}>Teks watermark</Text>
              <TextInput value={watermarkText} onChangeText={setWatermarkText} placeholder="Nama HP / HD cam" placeholderTextColor="#8295A5" style={s.input}/>
              <Text style={s.smallNote}>Pratinjau watermark tampil di layar kamera. Penyematan permanen ke file foto/video akan ditambahkan pada versi berikutnya.</Text>
            </>}
            {panel === 'ai' && <Text style={s.smallNote}>Fitur Tanya AI masih dalam pengembangan. Integrasi AI memerlukan layanan backend dan kunci API yang aman.</Text>}
            {panel === 'gallery' && <Text style={s.smallNote}>Foto dan video yang berhasil disimpan dapat dilihat melalui aplikasi Galeri perangkat.</Text>}
            {panel === 'updates' && <>
              <Text style={s.smallNote}>HD cam dibuat oleh Zaaxd dan tim Zaa Studio.</Text>
              <Text style={s.smallNote}>Fitur lainnya masih dibuat. Mohon sabar 😋</Text>
              <TouchableOpacity style={s.primary} onPress={() => Alert.alert('Channel update', 'Buka tautan channel WhatsApp dari browser perangkat: https://whatsapp.com/channel/0029Vb88eox5Ui2TA9weau0p')}><Text style={s.darkText}>Channel WhatsApp</Text></TouchableOpacity>
            </>}
          </ScrollView>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

function Setting({label, value, onValueChange}) {
  return <View style={s.settingRow}><Text style={s.settingLabel}>{label}</Text><Switch value={value} onValueChange={onValueChange} trackColor={{false:'#344655', true:'#367F91'}} thumbColor={value ? ACCENT : '#AAB7C2'}/></View>;
}

const s = StyleSheet.create({
  root:{flex:1,backgroundColor:'#050B12',paddingHorizontal:16,paddingTop:8},
  center:{flex:1,backgroundColor:'#050B12',alignItems:'center',justifyContent:'center',padding:28,gap:16},
  topbar:{height:64,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  brand:{color:'#F2FAFF',fontSize:25,fontWeight:'900',letterSpacing:1.2},
  subbrand:{color:'#7D9AA9',fontSize:9,letterSpacing:2,marginTop:2},
  topActions:{flexDirection:'row',gap:10},
  glassButton:{width:44,height:44,borderRadius:16,backgroundColor:'#172632',borderWidth:1,borderColor:'#385365',alignItems:'center',justifyContent:'center'},
  icon:{color:ACCENT,fontSize:20,fontWeight:'700'},
  cameraFrame:{flex:1.12,minHeight:260,maxHeight:520,borderRadius:28,overflow:'hidden',backgroundColor:'#14212B',borderWidth:1,borderColor:'#355162'},
  viewfinder:{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center'},
  cornerTL:{position:'absolute',top:18,left:18,width:26,height:26,borderTopWidth:2,borderLeftWidth:2,borderColor:'#D8F7FF'},
  cornerTR:{position:'absolute',top:18,right:18,width:26,height:26,borderTopWidth:2,borderRightWidth:2,borderColor:'#D8F7FF'},
  cornerBL:{position:'absolute',bottom:18,left:18,width:26,height:26,borderBottomWidth:2,borderLeftWidth:2,borderColor:'#D8F7FF'},
  cornerBR:{position:'absolute',bottom:18,right:18,width:26,height:26,borderBottomWidth:2,borderRightWidth:2,borderColor:'#D8F7FF'},
  centerCross:{width:26,height:26,alignItems:'center',justifyContent:'center',opacity:.7},
  crossH:{position:'absolute',width:26,height:1,backgroundColor:'#D8F7FF'},crossV:{position:'absolute',height:26,width:1,backgroundColor:'#D8F7FF'},
  cameraTopOverlay:{position:'absolute',top:14,left:14,right:14,flexDirection:'row',justifyContent:'space-between'},
  pill:{color:'#EAFBFF',fontSize:9,fontWeight:'800',letterSpacing:1,backgroundColor:'#06131DBB',paddingVertical:7,paddingHorizontal:10,borderRadius:20,overflow:'hidden'},
  watermark:{position:'absolute',bottom:16,right:16,alignItems:'flex-end',backgroundColor:'#06131D88',padding:8,borderRadius:10},
  watermarkMain:{color:'#FFFFFF',fontSize:13,fontWeight:'900'},watermarkSub:{color:'#D0EAF0',fontSize:8,letterSpacing:1},
  focusHint:{position:'absolute',top:'48%',alignSelf:'center',padding:6},focusText:{color:'#E7F9FF',fontSize:9,letterSpacing:2},
  controls:{paddingTop:12},
  quickRow:{flexDirection:'row',justifyContent:'space-around',paddingBottom:12},
  quick:{alignItems:'center',minWidth:55,gap:3},quickIcon:{color:ACCENT,fontSize:22},quickLabel:{color:'#A8BBC7',fontSize:10},
  modeRow:{flexDirection:'row',justifyContent:'center',gap:28,paddingVertical:8},
  modeText:{color:'#748895',fontSize:10,fontWeight:'800',letterSpacing:1.5},modeActive:{color:ACCENT},
  shutterRow:{height:92,flexDirection:'row',alignItems:'center',justifyContent:'space-around'},
  shutterOuter:{width:70,height:70,borderRadius:35,borderWidth:3,borderColor:'#EAFBFF',alignItems:'center',justifyContent:'center'},
  shutterInner:{width:56,height:56,borderRadius:28,backgroundColor:'#F4FCFF',alignItems:'center',justifyContent:'center'},
  recording:{borderColor:'#FF7582'},recordingInner:{backgroundColor:'#FF5266',borderRadius:12,width:28,height:28},
  sideButton:{width:68,alignItems:'center',gap:4},sideIcon:{color:'#D7EAF2',fontSize:23},sideLabel:{color:'#8EA4B2',fontSize:9},
  hint:{textAlign:'center',color:'#728996',fontSize:9,marginBottom:8},
  bottomBar:{height:38,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  bottomText:{color:'#6E8795',fontSize:9,fontWeight:'800',letterSpacing:2},secret:{color:'#9BC8D8',fontSize:19,letterSpacing:2,paddingHorizontal:18},
  hiddenMenu:{position:'absolute',bottom:42,left:20,right:20,backgroundColor:'#10202B',borderRadius:20,borderWidth:1,borderColor:'#426276',padding:16,zIndex:5},
  menuLine:{color:'#C8DCE5',fontSize:12,paddingVertical:5},panelTitle:{color:'#EAFBFF',fontSize:15,fontWeight:'900',letterSpacing:1},
  modalShade:{flex:1,backgroundColor:'#000A',justifyContent:'flex-end'},
  panel:{backgroundColor:'#0C1822',borderTopLeftRadius:26,borderTopRightRadius:26,padding:22,maxHeight:'75%',borderWidth:1,borderColor:'#294554'},
  panelHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:18},
  closeText:{color:ACCENT,fontSize:10,fontWeight:'800',letterSpacing:1},
  settingRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:13,borderBottomWidth:1,borderBottomColor:'#203440'},
  settingLabel:{color:'#D8E8EF',fontSize:14},fieldLabel:{color:'#A9C0CC',fontSize:11,marginTop:18,marginBottom:8},
  choiceRow:{flexDirection:'row',gap:8},choice:{padding:12,borderRadius:12,backgroundColor:'#172A36',borderWidth:1,borderColor:'#2C4554'},choiceOn:{borderColor:ACCENT,backgroundColor:'#1B3B49'},choiceText:{color:'#E7F8FF',fontSize:12,fontWeight:'700'},
  smallNote:{color:'#94AAB7',fontSize:12,lineHeight:19,marginBottom:12},
  input:{backgroundColor:'#142632',borderColor:'#385566',borderWidth:1,borderRadius:12,padding:12,color:'#F4FCFF',fontSize:14},
  primary:{backgroundColor:ACCENT,padding:14,borderRadius:14,alignItems:'center',marginTop:12},darkText:{color:'#06131B',fontWeight:'900'}
});