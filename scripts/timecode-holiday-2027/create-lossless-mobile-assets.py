import pathlib,gzip,json,hashlib,os
root=pathlib.Path('/opt/timecode-bot/timecode-bot/winter2027/winter_2027_game')
dest=root/'assets/mobile4'
assert not dest.exists(),'stage exists'
expected=json.loads("{\"assets/pine/hero.gltf\":{\"bytes\":3884,\"sha256\":\"912957ab30910aa5fab56640af4c4f21683d6f898aebf03ff576d4c0050a81f1\"},\"assets/pine/lod.bin\":{\"bytes\":3600668,\"sha256\":\"adc9d301be03c523f267f8cfae13c633c5d4756b82a4d0657249d9a2950c8122\"},\"assets/pine/hero.bin\":{\"bytes\":6362672,\"sha256\":\"395d6901e8294208cb3baac04b89e68b8bfedfaba4df1fdafc45743016358416\"},\"assets/pine/lod.gltf\":{\"bytes\":7501,\"sha256\":\"4228660e9d528a044db335f5ebad436a17996da98575ada2ac8602b60a6bfb8f\"},\"assets/pine/textures/pine_sapling_small_bark_arm_1k.jpg\":{\"bytes\":801278,\"sha256\":\"336a4680cd571b6076b67afee2310b290b8900d9d126eb39ec1ae92e95be2ea9\"},\"assets/pine/textures/pine_sapling_small_twig_arm_1k.jpg\":{\"bytes\":394056,\"sha256\":\"2eb0aa44124b5a4ae9401e00b23b3c916f4c3f421616ce1bb932f248fc061288\"},\"assets/pine/textures/pine_sapling_small_bark_diff_1k.jpg\":{\"bytes\":725265,\"sha256\":\"5c76836b01c3536fa0e24207b67bf4f3315b53ebe2b4ecc6f08dfcf3f8d74929\"},\"assets/pine/textures/pine_sapling_small_twig_nor_gl_1k.jpg\":{\"bytes\":692711,\"sha256\":\"76af87821d7ff00e25768d5d97a449394fe64a21ae55d099da7f5ed46d9098c8\"},\"assets/pine/textures/pine_sapling_small_twig_diff_1k.jpg\":{\"bytes\":477942,\"sha256\":\"54af7d6fb664b5a38bcb118b557bc50e01e86ec54d6f1a573c3e32c649a53362\"},\"assets/pine/textures/pine_sapling_small_bark_nor_gl_1k.jpg\":{\"bytes\":1016849,\"sha256\":\"05c46455531781b6cf18cae0648cf627f60ee942adaa8bcbfd1592fc2506a9e0\"},\"assets/pine/textures/pine_sapling_small_twig_diff_1k_lod.webp\":{\"bytes\":94874,\"sha256\":\"e7238f57ec907fedbb39cd2e1d142ae531b03b2ec218c0ca20acb266efca6580\"}}")
# Preflight every exact original asset; none is modified.
for name,meta in expected.items():
 raw=(root/name).read_bytes()
 assert len(raw)==meta['bytes'] and hashlib.sha256(raw).hexdigest()==meta['sha256'],name
dest.mkdir(mode=0o755)
manifest={'version':1,'files':[]};packed=0;original=0
for num,(name,meta) in enumerate(expected.items()):
 raw=(root/name).read_bytes();chunks=[];original+=len(raw)
 for n,off in enumerate(range(0,len(raw),256*1024)):
  block=raw[off:off+256*1024];file=f'f{num:02d}-{n:03d}.bin'
  zipped=gzip.compress(block,compresslevel=6,mtime=0);assert gzip.decompress(zipped)==block
  (dest/file).write_bytes(zipped);os.chmod(dest/file,0o644);packed+=len(zipped)
  chunks.append({'file':file,'index':n+1,'offset':off,'bytes':len(block)})
 mime={'.gltf':'model/gltf+json','.jpg':'image/jpeg','.webp':'image/webp','.bin':'application/octet-stream'}[pathlib.Path(name).suffix]
 manifest['files'].append({'path':name,'mime':mime,'bytes':len(raw),'sha256':meta['sha256'],'chunks':chunks})
(dest/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False));os.chmod(dest/'manifest.json',0o644)
print('Lossless test assets:',len(manifest['files']),'files, original',original,'compressed',packed,'chunks',sum(len(f['chunks']) for f in manifest['files']))
